// Core Entity Types
export interface Product {
  id: string;
  name: string;
  description?: string;
  tier: ProductTier;
  groupId?: string;
  suiteId?: string;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  status: ProductStatus;
}

export interface ProductVersion {
  id: string;
  productId: string;
  version: string;
  releaseDate?: Date;
  endOfLifeDate?: Date;
  phases: LifecyclePhase[];
  isHypothetical: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface LifecyclePhase {
  id: string;
  versionId: string;
  name: string;
  startDate: Date;
  endDate?: Date;
  status: PhaseStatus;
  color: string;
  order: number;
}

export interface ProductGroup {
  id: string;
  name: string;
  description?: string;
  type: 'public' | 'draft';
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductSuite {
  id: string;
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: UserRole;
  permissions: Permission[];
  createdAt: Date;
  updatedAt: Date;
  isActive: boolean;
}

export interface Activity {
  id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  changes?: Record<string, unknown>;
  timestamp: Date;
  ipAddress?: string;
}

// Enums
export enum ProductTier {
  TIER_1 = 'tier_1',
  TIER_2 = 'tier_2',
  TIER_3 = 'tier_3',
  STRATEGIC = 'strategic'
}

export enum ProductStatus {
  ACTIVE = 'active',
  DEPRECATED = 'deprecated',
  END_OF_LIFE = 'end_of_life',
  DRAFT = 'draft'
}

export enum PhaseStatus {
  PLANNED = 'planned',
  ACTIVE = 'active',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled'
}

export enum UserRole {
  ADMIN = 'admin',
  PRODUCT_MANAGER = 'product_manager',
  VIEWER = 'viewer'
}

export enum Permission {
  MANAGE_PRODUCTS = 'manage_products',
  MANAGE_USERS = 'manage_users',
  VIEW_ANALYTICS = 'view_analytics',
  EXPORT_DATA = 'export_data',
  MANAGE_GROUPS = 'manage_groups'
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  errors?: string[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}

// Filter and Query Types
export interface ProductFilters {
  tier?: ProductTier;
  status?: ProductStatus;
  groupId?: string;
  suiteId?: string;
  search?: string;
}

export interface TimelineFilters {
  productIds?: string[];
  versionIds?: string[];
  includeHypothetical?: boolean;
  includeUnsupported?: boolean;
  startDate?: Date;
  endDate?: Date;
}

// Chart and Visualization Types
export interface GanttChartData {
  productId: string;
  productName: string;
  versions: {
    versionId: string;
    version: string;
    phases: {
      phaseId: string;
      name: string;
      startDate: Date;
      endDate?: Date;
      color: string;
      status: PhaseStatus;
    }[];
  }[];
}

export interface TimelineZoom {
  level: 'year' | 'quarter' | 'month' | 'week';
  scale: number;
}

// Form Types
export interface ProductFormData {
  name: string;
  description?: string;
  tier: ProductTier;
  groupId?: string;
  suiteId?: string;
}

export interface VersionFormData {
  version: string;
  releaseDate?: Date;
  endOfLifeDate?: Date;
  isHypothetical: boolean;
}

export interface UserFormData {
  email: string;
  name: string;
  password: string;
  role: UserRole;
  permissions: Permission[];
}

// Authentication Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  permissions: Permission[];
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  permissions: Permission[];
  iat: number;
  exp: number;
} 