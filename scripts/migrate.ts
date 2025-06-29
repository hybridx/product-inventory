#!/usr/bin/env tsx

import { initDatabase } from '../server/db';

console.log('🔄 Running database migrations...');

try {
  initDatabase();
  console.log('✅ Database migrations completed successfully!');
} catch (error) {
  console.error('❌ Database migration failed:', error);
  process.exit(1);
} 