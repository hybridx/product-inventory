#!/usr/bin/env tsx

import { dbService } from '../server/db';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { UserRole, Permission, ProductTier, ProductStatus, PhaseStatus } from '../types';

console.log('🌱 Seeding database with sample data...');

try {
  // Clean up existing data in the correct order (respecting foreign key constraints)
  console.log('🧹 Cleaning existing data...');
  dbService.execute('DELETE FROM activities');
  dbService.execute('DELETE FROM lifecycle_phases');
  dbService.execute('DELETE FROM product_versions');
  dbService.execute('DELETE FROM products');
  dbService.execute('DELETE FROM product_suites');
  dbService.execute('DELETE FROM product_groups');
  dbService.execute('DELETE FROM users');
  
  // Create admin user
  const adminId = uuidv4();
  const hashedPassword = await bcrypt.hash('admin123', 10);
  
  dbService.execute(`
    INSERT INTO users (id, email, name, password_hash, role, permissions, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    adminId,
    'admin@redhat.com',
    'System Administrator',
    hashedPassword,
    UserRole.ADMIN,
    JSON.stringify([Permission.MANAGE_PRODUCTS, Permission.MANAGE_USERS, Permission.VIEW_ANALYTICS, Permission.EXPORT_DATA, Permission.MANAGE_GROUPS]),
    1
  ]);

  // Create product manager user
  const pmId = uuidv4();
  const pmPassword = await bcrypt.hash('pm123', 10);
  
  dbService.execute(`
    INSERT INTO users (id, email, name, password_hash, role, permissions, is_active)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [
    pmId,
    'pm@redhat.com',
    'Product Manager',
    pmPassword,
    UserRole.PRODUCT_MANAGER,
    JSON.stringify([Permission.MANAGE_PRODUCTS, Permission.VIEW_ANALYTICS, Permission.EXPORT_DATA]),
    1
  ]);

  // Create product groups
  const group1Id = uuidv4();
  const group2Id = uuidv4();
  
  dbService.execute(`
    INSERT INTO product_groups (id, name, description, type)
    VALUES (?, ?, ?, ?)
  `, [group1Id, 'Core Infrastructure', 'Core Red Hat infrastructure products', 'public']);
  
  dbService.execute(`
    INSERT INTO product_groups (id, name, description, type)
    VALUES (?, ?, ?, ?)
  `, [group2Id, 'Application Services', 'Application development and integration services', 'public']);

  // Create product suites
  const suite1Id = uuidv4();
  const suite2Id = uuidv4();
  
  dbService.execute(`
    INSERT INTO product_suites (id, name, description)
    VALUES (?, ?, ?)
  `, [suite1Id, 'OpenShift Platform', 'Complete container platform suite']);
  
  dbService.execute(`
    INSERT INTO product_suites (id, name, description)
    VALUES (?, ?, ?)
  `, [suite2Id, 'Middleware Suite', 'Enterprise middleware and integration']);

  // Create sample products
  const products = [
    {
      id: uuidv4(),
      name: 'Red Hat Enterprise Linux',
      description: 'The world\'s leading enterprise Linux platform',
      tier: ProductTier.STRATEGIC,
      groupId: group1Id,
      status: ProductStatus.ACTIVE
    },
    {
      id: uuidv4(),
      name: 'OpenShift Container Platform',
      description: 'Kubernetes platform for hybrid cloud deployments',
      tier: ProductTier.STRATEGIC,
      groupId: group1Id,
      suiteId: suite1Id,
      status: ProductStatus.ACTIVE
    },
    {
      id: uuidv4(),
      name: 'Red Hat JBoss EAP',
      description: 'Java application server for enterprise applications',
      tier: ProductTier.TIER_1,
      groupId: group2Id,
      suiteId: suite2Id,
      status: ProductStatus.ACTIVE
    },
    {
      id: uuidv4(),
      name: 'Red Hat Satellite',
      description: 'Systems management solution for Red Hat infrastructure',
      tier: ProductTier.TIER_2,
      groupId: group1Id,
      status: ProductStatus.ACTIVE
    }
  ];

  for (const product of products) {
    dbService.execute(`
      INSERT INTO products (id, name, description, tier, group_id, suite_id, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      product.id,
      product.name,
      product.description,
      product.tier,
      product.groupId,
      product.suiteId || null,
      product.status,
      adminId
    ]);

    // Create versions for each product
    const versions = [
      { version: '8.9', isHypothetical: false },
      { version: '9.0', isHypothetical: false },
      { version: '9.1', isHypothetical: false },
      { version: '9.2', isHypothetical: true }
    ];

    for (const versionData of versions) {
      const versionId = uuidv4();
      const releaseDate = new Date();
      releaseDate.setMonth(releaseDate.getMonth() - Math.random() * 24);
      
      const endOfLifeDate = new Date(releaseDate);
      endOfLifeDate.setFullYear(endOfLifeDate.getFullYear() + 3);

      dbService.execute(`
        INSERT INTO product_versions (id, product_id, version, release_date, end_of_life_date, is_hypothetical)
        VALUES (?, ?, ?, ?, ?, ?)
      `, [
        versionId,
        product.id,
        versionData.version,
        releaseDate.toISOString(),
        endOfLifeDate.toISOString(),
        versionData.isHypothetical ? 1 : 0
      ]);

      // Create lifecycle phases for each version
      const phases = [
        {
          name: 'Development',
          duration: 6, // months
          color: '#3B82F6',
          status: PhaseStatus.COMPLETED
        },
        {
          name: 'General Availability',
          duration: 12,
          color: '#10B981',
          status: PhaseStatus.ACTIVE
        },
        {
          name: 'Maintenance Support',
          duration: 24,
          color: '#F59E0B',
          status: PhaseStatus.PLANNED
        },
        {
          name: 'End of Life',
          duration: 0,
          color: '#EF4444',
          status: PhaseStatus.PLANNED
        }
      ];

      let currentDate = new Date(releaseDate);
      currentDate.setMonth(currentDate.getMonth() - 6); // Start 6 months before release

      phases.forEach((phase, index) => {
        const phaseId = uuidv4();
        const startDate = new Date(currentDate);
        const endDate = phase.duration > 0 ? new Date(currentDate) : null;
        
        if (endDate && phase.duration > 0) {
          endDate.setMonth(endDate.getMonth() + phase.duration);
          currentDate = new Date(endDate);
        }

        dbService.execute(`
          INSERT INTO lifecycle_phases (id, version_id, name, start_date, end_date, status, color, phase_order)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          phaseId,
          versionId,
          phase.name,
          startDate.toISOString(),
          endDate?.toISOString() || null,
          phase.status,
          phase.color,
          index
        ]);
      });
    }
  }

  // Create some sample activities
  const activities = [
    'Created product',
    'Updated product version',
    'Added lifecycle phase',
    'Modified product tier',
    'Exported product data'
  ];

  for (let i = 0; i < 10; i++) {
    const activityId = uuidv4();
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    const randomActivity = activities[Math.floor(Math.random() * activities.length)];
    
    dbService.execute(`
      INSERT INTO activities (id, user_id, action, entity_type, entity_id, changes, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      activityId,
      Math.random() > 0.5 ? adminId : pmId,
      randomActivity,
      'product',
      randomProduct.id,
      JSON.stringify({ field: 'status', oldValue: 'draft', newValue: 'active' }),
      '127.0.0.1'
    ]);
  }

  console.log('✅ Database seeded successfully!');
  console.log('📝 Sample users created:');
  console.log('   Admin: admin@redhat.com / admin123');
  console.log('   Product Manager: pm@redhat.com / pm123');
  
} catch (error) {
  console.error('❌ Database seeding failed:', error);
  process.exit(1);
} 