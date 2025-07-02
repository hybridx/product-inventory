import type Database from 'better-sqlite3';

// Interface Segregation Principle - separate interfaces for different concerns
export interface IQueryExecutor {
  query<T = unknown>(sql: string, params?: unknown[]): T[];
  queryOne<T = unknown>(sql: string, params?: unknown[]): T | null;
  execute(sql: string, params?: unknown[]): Database.RunResult;
}

export interface ITransactionManager {
  transaction<T>(fn: () => T): T;
}

export interface IConnectionManager {
  close(): void;
}

// Combined interface for full database operations
export interface IDatabaseService extends IQueryExecutor, ITransactionManager, IConnectionManager {}

// Repository interfaces following Single Responsibility Principle
export interface IProductRepository {
  findAll(filters?: Record<string, unknown>): Promise<unknown[]>;
  findById(id: string): Promise<unknown | null>;
  create(data: Record<string, unknown>): Promise<unknown>;
  update(id: string, data: Record<string, unknown>): Promise<unknown>;
  delete(id: string): Promise<void>;
}

export interface IUserRepository {
  findByEmail(email: string): Promise<unknown | null>;
  findById(id: string): Promise<unknown | null>;
  create(data: Record<string, unknown>): Promise<unknown>;
  updateLastLogin(id: string): Promise<void>;
}

export interface IActivityRepository {
  log(activity: Record<string, unknown>): Promise<void>;
  findByUser(userId: string, limit?: number): Promise<unknown[]>;
  findRecent(limit?: number): Promise<unknown[]>;
} 