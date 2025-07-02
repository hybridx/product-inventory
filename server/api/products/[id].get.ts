import { dbService } from '~/server/db';
import { getUserFromToken } from '~/server/utils/auth';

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

    const productId = getRouterParam(event, 'id');

    if (!productId) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Product ID is required'
      });
    }

    // Get product with relations
    const product = dbService.queryOne(`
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

    if (!product) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Product not found'
      });
    }

    // Get product versions with phases
    const versions = dbService.query(`
      SELECT 
        pv.*,
        (
          SELECT JSON_GROUP_ARRAY(
            JSON_OBJECT(
              'id', lp.id,
              'name', lp.name,
              'startDate', lp.start_date,
              'endDate', lp.end_date,
              'status', lp.status,
              'color', lp.color,
              'order', lp.phase_order
            )
          )
          FROM lifecycle_phases lp 
          WHERE lp.version_id = pv.id 
          ORDER BY lp.phase_order
        ) as phases
      FROM product_versions pv
      WHERE pv.product_id = ?
      ORDER BY pv.created_at DESC
    `, [productId]) as Record<string, unknown>[];

    return {
      success: true,
      data: {
        ...product as Record<string, unknown>,
        versions: versions.map((v) => ({
          ...v,
          phases: v.phases && typeof v.phases === 'string' ? JSON.parse(v.phases) : []
        }))
      }
    };
  } catch (error: unknown) {
    console.error('Product get error:', error);
    
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error;
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error'
    });
  }
}); 