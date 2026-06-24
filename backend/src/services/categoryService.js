const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const categoryService = {
  async findAll() {
    const result = await pool.query(
      `SELECT c.*,
              (SELECT COUNT(*) FROM courses WHERE category_id = c.id AND status = 'published') as course_count
       FROM course_categories c
       ORDER BY c.sort_order, c.name`
    );
    return result.rows;
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT c.*,
              (SELECT COUNT(*) FROM courses WHERE category_id = c.id) as course_count
       FROM course_categories c WHERE c.id = $1`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Category not found');
    return result.rows[0];
  },

  async create(data) {
    const slug = data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const result = await pool.query(
      `INSERT INTO course_categories (name, slug, description, icon, parent_id, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [data.name, slug, data.description, data.icon, data.parentId || null, data.sortOrder || 0]
    );
    return result.rows[0];
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    if (data.name !== undefined) { fields.push(`name = $${paramIndex}`); params.push(data.name); paramIndex++; }
    if (data.description !== undefined) { fields.push(`description = $${paramIndex}`); params.push(data.description); paramIndex++; }
    if (data.icon !== undefined) { fields.push(`icon = $${paramIndex}`); params.push(data.icon); paramIndex++; }
    if (data.sortOrder !== undefined) { fields.push(`sort_order = $${paramIndex}`); params.push(data.sortOrder); paramIndex++; }
    if (data.isActive !== undefined) { fields.push(`is_active = $${paramIndex}`); params.push(data.isActive); paramIndex++; }

    if (fields.length === 0) throw new NotFoundError('No fields to update');
    fields.push('updated_at = NOW()');
    params.push(id);

    const result = await pool.query(
      `UPDATE course_categories SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('Category not found');
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM course_categories WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Category not found');
    return true;
  },
};

module.exports = categoryService;
