// DRY principle - centralized response handling
export function createSuccessResponse<T>(data: T, message?: string) {
  return {
    success: true,
    data,
    ...(message && { message })
  };
}

export function createErrorResponse(statusCode: number, message: string, errors?: string[]) {
  throw createError({
    statusCode,
    statusMessage: message,
    data: { errors }
  });
}

export function handleServiceError(error: unknown, operation: string): never {
  console.error(`${operation} failed:`, error);
  
  if (error && typeof error === 'object' && 'statusCode' in error) {
    throw error;
  }
  
  const message = error instanceof Error ? error.message : 'Internal server error';
  throw createError({
    statusCode: 500,
    statusMessage: message
  });
}

// Common validation utilities (DRY)
export function validateRequired(value: unknown, fieldName: string): void {
  if (!value || (typeof value === 'string' && !value.trim())) {
    createErrorResponse(400, `${fieldName} is required`);
  }
}

export function validateEmail(email: string): void {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    createErrorResponse(400, 'Invalid email format');
  }
}

export function validateUUID(id: string, fieldName = 'ID'): void {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    createErrorResponse(400, `Invalid ${fieldName} format`);
  }
} 