import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import type { IDatabaseService } from '../interfaces/database';
import type { LoginCredentials, AuthUser, JWTPayload, Permission, UserRole } from '~/types';
import { BaseService } from './base';

// Single Responsibility: Handle authentication and authorization
export class AuthService extends BaseService {
  private readonly jwtSecret: string;

  constructor(database: IDatabaseService, jwtSecret: string) {
    super(database);
    this.jwtSecret = jwtSecret;
  }

  async login(credentials: LoginCredentials): Promise<{ token: string; user: AuthUser }> {
    try {
      this.validateRequired(credentials.email, 'Email');
      this.validateRequired(credentials.password, 'Password');
      this.validateEmail(credentials.email);

      // Find user by email
      const dbUser = await this.db.queryOne<{
        id: string;
        email: string;
        name: string;
        password_hash: string;
        role: string;
        permissions: string;
        is_active: number;
      }>(`
        SELECT id, email, name, password_hash, role, permissions, is_active
        FROM users 
        WHERE email = ? AND is_active = 1
      `, [credentials.email]);

      if (!dbUser) {
        throw new Error('Invalid credentials');
      }

      // Verify password
      const isValidPassword = await this.verifyPassword(credentials.password, dbUser.password_hash);
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      // Parse permissions and create auth user
      const permissions: Permission[] = JSON.parse(dbUser.permissions || '[]');
      const authUser = this.createAuthUser(dbUser, permissions);

      // Generate JWT token
      const token = this.generateToken(authUser);

      return { token, user: authUser };
    } catch (error) {
      this.handleError(error, 'User login');
    }
  }

  async verifyToken(token: string): Promise<JWTPayload | null> {
    try {
      return jwt.verify(token, this.jwtSecret) as JWTPayload;
    } catch {
      return null;
    }
  }

  async hashPassword(password: string): Promise<string> {
    try {
      this.validateRequired(password, 'Password');
      return await bcrypt.hash(password, 10);
    } catch (error) {
      this.handleError(error, 'Hash password');
    }
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    try {
      return await bcrypt.compare(password, hash);
    } catch (error) {
      this.handleError(error, 'Verify password');
    }
  }

  async getUserFromAuthHeader(authHeader?: string): Promise<JWTPayload | null> {
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7);
    try {
      return await this.verifyToken(token);
    } catch {
      return null;
    }
  }

  // Private helper methods (DRY principle)
  private generateToken(user: AuthUser): string {
    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
    };

    return jwt.sign(payload, this.jwtSecret);
  }

  private createAuthUser(dbUser: {
    id: string;
    email: string;
    name: string;
    role: string;
  }, permissions: Permission[]): AuthUser {
    return {
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role as UserRole,
      permissions
    };
  }
}