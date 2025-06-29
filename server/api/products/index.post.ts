import { dbService } from '~/server/db';
import { getUserFromToken } from '~/server/utils/auth';
import type { ProductFormData } from '~/types';
import { Permission } from '~/types';

export default defineEventHandler(async (event) => {
  try {
    // Check authentication
    const authHeader = getHeader(event, 'authorization');
    const user = getUserFromToken(authHeader);

    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized'
      });
    }

    // Check permissions
    if (!user.permissions.includes(Permission.MANAGE_PRODUCTS)) {
      throw createError({
        statusCode: 403,
        statusMessage: 'Insufficient permissions'
      });
    }

    const body = await readBody<ProductFormData>(event);

    // Validate required fields
    if (!body.name?.trim()) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Product name is required'
      });
    }

    if (!body.tier) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Product tier is required'
      });
    }

    // Check if product name already exists
    const existingProduct = dbService.queryOne(`
      SELECT id FROM products WHERE name = ?
    `, [body.name.trim()]);

    if (existingProduct) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Product name already exists'
      });
    }

    // Create product
    const productId = crypto.randomUUID();
    const now = new Date().toISOString();

    dbService.execute(`
      INSERT INTO products (id, name, description, tier, group_id, suite_id, status, created_by, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      productId,
      body.name.trim(),
      body.description?.trim() || null,
      body.tier,
      body.groupId || null,
      body.suiteId || null,
      'draft', // New products start as draft
      user.userId,
      now,
      now
    ]);

    // Log activity
    dbService.execute(`
      INSERT INTO activities (id, user_id, action, entity_type, entity_id, changes, ip_address)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      crypto.randomUUID(),
      user.userId,
      'Created product',
      'product',
      productId,
      JSON.stringify({ name: body.name, tier: body.tier }),
      getHeaders(event)['x-forwarded-for'] || getHeaders(event)['x-real-ip'] || 'unknown'
    ]);

    // Get created product with relations
    const createdProduct = dbService.queryOne(`
      SELECT 
        p.*,
        pg.name as group_name,
        ps.name as suite_name,
        u.name as created_by_name
      FROM products p
      LEFT JOIN product_groups pg ON p.group_id = pg.id
      LEFT JOIN product_suites ps ON p.suite_id = ps.id
      LEFT JOIN users u ON p.created_by = u.id
      WHERE p.id = ?
    `, [productId]);

    return {
      success: true,
      data: createdProduct,
      message: 'Product created successfully'
    };
  } catch (error: unknown) {
    console.error('Product creation error:', error);
    
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error;
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error'
    });
  }
}); 