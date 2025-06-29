import { dbService } from '~/server/db';
import { getUserFromToken } from '~/server/utils/auth';
import type { ProductFilters, ProductTier, ProductStatus } from '~/types';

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

    // Parse query parameters
    const query = getQuery(event);
    const page = Math.max(1, parseInt(query.page as string) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit as string) || 20));
    const offset = (page - 1) * limit;

    const filters: ProductFilters = {
      tier: query.tier as ProductTier,
      status: query.status as ProductStatus,
      groupId: query.groupId as string,
      suiteId: query.suiteId as string,
      search: query.search as string
    };

    // Build WHERE clause
    const conditions: string[] = [];
    const params: unknown[] = [];

    if (filters.tier) {
      conditions.push('p.tier = ?');
      params.push(filters.tier);
    }

    if (filters.status) {
      conditions.push('p.status = ?');
      params.push(filters.status);
    }

    if (filters.groupId) {
      conditions.push('p.group_id = ?');
      params.push(filters.groupId);
    }

    if (filters.suiteId) {
      conditions.push('p.suite_id = ?');
      params.push(filters.suiteId);
    }

    if (filters.search) {
      conditions.push('(p.name LIKE ? OR p.description LIKE ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM products p
      ${whereClause}
    `;
    const countResult = dbService.queryOne<{ total: number }>(countQuery, params);
    const total = countResult?.total || 0;

    // Get products
    const productsQuery = `
      SELECT 
        p.*,
        pg.name as group_name,
        ps.name as suite_name,
        u.name as created_by_name
      FROM products p
      LEFT JOIN product_groups pg ON p.group_id = pg.id
      LEFT JOIN product_suites ps ON p.suite_id = ps.id
      LEFT JOIN users u ON p.created_by = u.id
      ${whereClause}
      ORDER BY p.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const products = dbService.query(productsQuery, [...params, limit, offset]);

    return {
      success: true,
      data: {
        items: products,
        total,
        page,
        limit,
        hasNext: (page * limit) < total,
        hasPrev: page > 1
      }
    };
  } catch (error: unknown) {
    console.error('Products list error:', error);
    
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error;
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error'
    });
  }
}); 