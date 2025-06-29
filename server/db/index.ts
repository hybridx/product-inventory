import Database from 'better-sqlite3';

// Get database path from environment or use default
const dbPath = process.env.DB_PATH || './database.sqlite';
const db = new Database(dbPath);

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Create tables
export function initDatabase() {
  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('admin', 'product_manager', 'viewer')),
      permissions TEXT NOT NULL DEFAULT '[]',
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Product groups table
  db.exec(`
    CREATE TABLE IF NOT EXISTS product_groups (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      type TEXT NOT NULL CHECK (type IN ('public', 'draft')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Product suites table
  db.exec(`
    CREATE TABLE IF NOT EXISTS product_suites (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Products table
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      tier TEXT NOT NULL CHECK (tier IN ('tier_1', 'tier_2', 'tier_3', 'strategic')),
      group_id TEXT,
      suite_id TEXT,
      status TEXT NOT NULL CHECK (status IN ('active', 'deprecated', 'end_of_life', 'draft')),
      created_by TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (group_id) REFERENCES product_groups(id),
      FOREIGN KEY (suite_id) REFERENCES product_suites(id),
      FOREIGN KEY (created_by) REFERENCES users(id)
    )
  `);

  // Product versions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS product_versions (
      id TEXT PRIMARY KEY,
      product_id TEXT NOT NULL,
      version TEXT NOT NULL,
      release_date DATETIME,
      end_of_life_date DATETIME,
      is_hypothetical BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
      UNIQUE(product_id, version)
    )
  `);

  // Lifecycle phases table
  db.exec(`
    CREATE TABLE IF NOT EXISTS lifecycle_phases (
      id TEXT PRIMARY KEY,
      version_id TEXT NOT NULL,
      name TEXT NOT NULL,
      start_date DATETIME NOT NULL,
      end_date DATETIME,
      status TEXT NOT NULL CHECK (status IN ('planned', 'active', 'completed', 'cancelled')),
      color TEXT NOT NULL DEFAULT '#3B82F6',
      phase_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (version_id) REFERENCES product_versions(id) ON DELETE CASCADE
    )
  `);

  // Activities table
  db.exec(`
    CREATE TABLE IF NOT EXISTS activities (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      changes TEXT,
      ip_address TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  // Create indexes for better performance
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_products_tier ON products(tier);
    CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
    CREATE INDEX IF NOT EXISTS idx_products_group ON products(group_id);
    CREATE INDEX IF NOT EXISTS idx_versions_product ON product_versions(product_id);
    CREATE INDEX IF NOT EXISTS idx_phases_version ON lifecycle_phases(version_id);
    CREATE INDEX IF NOT EXISTS idx_activities_user ON activities(user_id);
    CREATE INDEX IF NOT EXISTS idx_activities_entity ON activities(entity_type, entity_id);
  `);
}

// Generic database operations
export class DatabaseService {
  private db: Database.Database;

  constructor() {
    this.db = db;
  }

  // Generic query methods
  query<T = unknown>(sql: string, params?: unknown[]): T[] {
    try {
      const stmt = this.db.prepare(sql);
      return stmt.all(params || []) as T[];
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  queryOne<T = unknown>(sql: string, params?: unknown[]): T | null {
    try {
      const stmt = this.db.prepare(sql);
      return (stmt.get(params || []) as T) || null;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  execute(sql: string, params?: unknown[]): Database.RunResult {
    try {
      const stmt = this.db.prepare(sql);
      return stmt.run(params || []);
    } catch (error) {
      console.error('Database execution error:', error);
      throw error;
    }
  }

  // Transaction support
  transaction<T>(fn: () => T): T {
    const transaction = this.db.transaction(fn);
    return transaction();
  }

  // Close database connection
  close() {
    this.db.close();
  }
}

// Export singleton instance
export const dbService = new DatabaseService();

// Initialize database on import
initDatabase(); 