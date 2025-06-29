import { getUserFromToken } from '~/server/utils/auth';

export default defineEventHandler(async (event) => {
  try {
    const authHeader = getHeader(event, 'authorization');
    const user = getUserFromToken(authHeader);

    if (!user) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Unauthorized'
      });
    }

    return {
      success: true,
      data: {
        id: user.userId,
        email: user.email,
        role: user.role,
        permissions: user.permissions
      }
    };
  } catch (error: unknown) {
    console.error('Auth me error:', error);
    
    if (error && typeof error === 'object' && 'statusCode' in error) {
      throw error;
    }
    
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error'
    });
  }
}); 