import { dbService } from '~/server/db';
import { verifyPassword, generateToken, userToAuthUser } from '~/server/utils/auth';
import type { LoginCredentials, Permission, UserRole } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody<LoginCredentials>(event);
    
    if (!body.email || !body.password) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Email and password are required'
      });
    }

    // Find user by email
    const dbUser = dbService.queryOne<{
      id: string;
      email: string;
      name: string;
      password_hash: string;
      role: string;
      permissions: string;
      is_active: number;
      created_at: string;
      updated_at: string;
    }>(`
      SELECT id, email, name, password_hash, role, permissions, is_active, created_at, updated_at
      FROM users 
      WHERE email = ? AND is_active = 1
    `, [body.email]);

    if (!dbUser) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid credentials'
      });
    }

    // Verify password
    const isValidPassword = await verifyPassword(body.password, dbUser.password_hash);
    if (!isValidPassword) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid credentials'
      });
    }

    // Parse permissions
    const permissions: Permission[] = JSON.parse(dbUser.permissions || '[]');

    // Create auth user object
    const authUser = userToAuthUser({
      id: dbUser.id,
      email: dbUser.email,
      name: dbUser.name,
      passwordHash: dbUser.password_hash,
      role: dbUser.role as UserRole,
      permissions,
      createdAt: new Date(dbUser.created_at),
      updatedAt: new Date(dbUser.updated_at),
      isActive: Boolean(dbUser.is_active)
    });

    // Generate JWT token
    const token = generateToken(authUser);

    // Log activity
    dbService.execute(`
      INSERT INTO activities (id, user_id, action, entity_type, entity_id, ip_address)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      crypto.randomUUID(),
      dbUser.id,
      'User logged in',
      'user',
      dbUser.id,
      getHeaders(event)['x-forwarded-for'] || getHeaders(event)['x-real-ip'] || 'unknown'
    ]);

    return {
      success: true,
      data: {
        token,
        user: authUser
      }
    };
  } catch (error: unknown) {
    console.error('Login error:', error);
    
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error;
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error'
    });
  }
}); 