import type { Product, ProductFormData, ProductFilters } from '~/types';
import { BaseService } from './base';

// Single Responsibility: Handle all product-related operations
export class ProductService extends BaseService {

  async findAll(filters: ProductFilters = {}): Promise<Product[]> {
    try {
      const conditions: string[] = [];
      const params: unknown[] = [];

      // Build dynamic WHERE clause (Open/Closed Principle)
      this.buildWhereClause(filters, conditions, params);

      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      
      const query = `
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
      `;

      return this.db.query<Product>(query, params);
    } catch (error) {
      this.handleError(error, 'Find products');
    }
  }

  async findById(id: string): Promise<Product | null> {
    try {
      this.validateUUID(id, 'Product ID');

      const product = this.db.queryOne<Product>(`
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
      `, [id]);

      return product;
    } catch (error) {
      this.handleError(error, 'Find product by ID');
    }
  }

  async create(data: ProductFormData & { createdBy: string }): Promise<Product> {
    try {
      // Validation (DRY - using base class methods)
      this.validateRequired(data.name, 'Product name');
      this.validateRequired(data.tier, 'Product tier');
      this.validateUUID(data.createdBy, 'Created by user ID');

      // Check for duplicate names
      if (await this.exists('products', 'name', data.name.trim())) {
        throw new Error('Product name already exists');
      }

      const productId = this.generateId();
      const now = this.getCurrentTimestamp();

      // Create product in transaction (Dependency Inversion)
      this.db.execute(`
        INSERT INTO products (id, name, description, tier, group_id, suite_id, status, created_by, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        productId,
        data.name.trim(),
        data.description?.trim() || null,
        data.tier,
        data.groupId || null,
        data.suiteId || null,
        'draft',
        data.createdBy,
        now,
        now
      ]);

      // Return the created product
      const createdProduct = await this.findById(productId);
      if (!createdProduct) {
        throw new Error('Failed to retrieve created product');
      }
      return createdProduct;
    } catch (error) {
      this.handleError(error, 'Create product');
    }
  }

  async update(id: string, data: Partial<ProductFormData>): Promise<Product> {
    try {
      this.validateUUID(id, 'Product ID');

      // Check if product exists
      const existingProduct = await this.findById(id);
      if (!existingProduct) {
        throw new Error('Product not found');
      }

      const updateFields: string[] = [];
      const params: unknown[] = [];

      // Build dynamic UPDATE clause (Open/Closed Principle)
      this.buildUpdateClause(data, updateFields, params);
      
      if (updateFields.length === 0) {
        return existingProduct;
      }

      params.push(this.getCurrentTimestamp(), id);

      this.db.execute(`
        UPDATE products 
        SET ${updateFields.join(', ')}, updated_at = ?
        WHERE id = ?
      `, params);

      const updatedProduct = await this.findById(id);
      if (!updatedProduct) {
        throw new Error('Failed to retrieve updated product');
      }
      return updatedProduct;
    } catch (error) {
      this.handleError(error, 'Update product');
    }
  }

  async delete(id: string): Promise<void> {
    try {
      this.validateUUID(id, 'Product ID');

      const result = this.db.execute('DELETE FROM products WHERE id = ?', [id]);
      
      if (result.changes === 0) {
        throw new Error('Product not found');
      }
    } catch (error) {
      this.handleError(error, 'Delete product');
    }
  }

  // Private helper methods (DRY principle)
  private buildWhereClause(filters: ProductFilters, conditions: string[], params: unknown[]): void {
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
  }

  private buildUpdateClause(data: Partial<ProductFormData>, fields: string[], params: unknown[]): void {
    if (data.name?.trim()) {
      fields.push('name = ?');
      params.push(data.name.trim());
    }

    if (data.description !== undefined) {
      fields.push('description = ?');
      params.push(data.description?.trim() || null);
    }

    if (data.tier) {
      fields.push('tier = ?');
      params.push(data.tier);
    }

    if (data.groupId !== undefined) {
      fields.push('group_id = ?');
      params.push(data.groupId || null);
    }

    if (data.suiteId !== undefined) {
      fields.push('suite_id = ?');
      params.push(data.suiteId || null);
    }
  }
} 