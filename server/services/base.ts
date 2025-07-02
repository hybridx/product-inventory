import type { IDatabaseService } from '../interfaces/database';

// Abstract base service following DRY principle
export abstract class BaseService {
  protected db: IDatabaseService;

  constructor(database: IDatabaseService) {
    this.db = database;
  }

  // Common validation methods (DRY)
  protected validateRequired(value: unknown, fieldName: string): void {
    if (!value || (typeof value === 'string' && !value.trim())) {
      throw new Error(`${fieldName} is required`);
    }
  }

  protected validateEmail(email: string): void {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }
  }

  protected validateUUID(id: string, fieldName = 'ID'): void {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(id)) {
      throw new Error(`Invalid ${fieldName} format`);
    }
  }

  // Common database operations (DRY)
  protected async exists(table: string, column: string, value: unknown): Promise<boolean> {
    const result = this.db.queryOne<{ count: number }>(
      `SELECT COUNT(*) as count FROM ${table} WHERE ${column} = ?`,
      [value]
    );
    return (result?.count ?? 0) > 0;
  }

  protected generateId(): string {
    return crypto.randomUUID();
  }

  protected getCurrentTimestamp(): string {
    return new Date().toISOString();
  }

  // Common error handling (DRY)
  protected handleError(error: unknown, operation: string): never {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`${operation} failed:`, message);
    throw new Error(`${operation} failed: ${message}`);
  }
} 