const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const courseService = {
  async findAll({ search, category, level, status, page = 1, limit = 20 }) {
    const offset = (page - 1) * limit;
    let where = ['1=1'];
    let params = [];
    let paramIndex = 1;

    if (search) {
      where.push(`(c.title ILIKE $${paramIndex} OR c.short_description ILIKE $${paramIndex})`);
      params.push(`%${search}%`);
      paramIndex++;
    }
    if (category) {
      where.push(`c.category_id = $${paramIndex}`);
      params.push(category);
      paramIndex++;
    }
    if (level) {
      where.push(`c.level = $${paramIndex}`);
      params.push(level);
      paramIndex++;
    }
    if (status) {
      where.push(`c.status = $${paramIndex}`);
      params.push(status);
      paramIndex++;
    } else {
      where.push("c.status = 'published'");
    }

    const whereClause = where.join(' AND ');

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM courses c WHERE ${whereClause}`,
      params
    );
    const total = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT c.*, cat.name as category_name,
              u.first_name || ' ' || u.last_name as teacher_name
       FROM courses c
       LEFT JOIN course_categories cat ON c.category_id = cat.id
       LEFT JOIN teachers t ON c.teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE ${whereClause}
       ORDER BY c.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    return { courses: result.rows, total, page, limit };
  },

  async findBySlug(slug) {
    const result = await pool.query(
      `SELECT c.*, cat.name as category_name, cat.slug as category_slug,
              u.first_name || ' ' || u.last_name as teacher_name, u.avatar_url as teacher_avatar,
              (SELECT COUNT(*) FROM enrollments WHERE course_id = c.id) as student_count,
              (SELECT COUNT(*) FROM lessons l JOIN course_modules cm ON l.module_id = cm.id WHERE cm.course_id = c.id) as lesson_count
       FROM courses c
       LEFT JOIN course_categories cat ON c.category_id = cat.id
       LEFT JOIN teachers t ON c.teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE c.slug = $1`,
      [slug]
    );
    if (result.rows.length === 0) throw new NotFoundError('Course not found');
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query(
      `SELECT c.*, cat.name as category_name,
              u.first_name || ' ' || u.last_name as teacher_name
       FROM courses c
       LEFT JOIN course_categories cat ON c.category_id = cat.id
       LEFT JOIN teachers t ON c.teacher_id = t.id
       LEFT JOIN users u ON t.user_id = u.id
       WHERE c.id = $1`,
      [id]
    );
    if (result.rows.length === 0) throw new NotFoundError('Course not found');
    return result.rows[0];
  },

  async create(data) {
    const slug = data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') + '-' + Date.now();
    const result = await pool.query(
      `INSERT INTO courses (teacher_id, category_id, title, slug, description, short_description, price, level, is_free, duration_hours)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [data.teacherId, data.categoryId, data.title, slug, data.description, data.shortDescription, data.price || 0, data.level || 'beginner', data.isFree || false, data.durationHours]
    );
    return result.rows[0];
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    if (data.title !== undefined) { fields.push(`title = $${paramIndex}`); params.push(data.title); paramIndex++; }
    if (data.categoryId !== undefined) { fields.push(`category_id = $${paramIndex}`); params.push(data.categoryId); paramIndex++; }
    if (data.description !== undefined) { fields.push(`description = $${paramIndex}`); params.push(data.description); paramIndex++; }
    if (data.shortDescription !== undefined) { fields.push(`short_description = $${paramIndex}`); params.push(data.shortDescription); paramIndex++; }
    if (data.price !== undefined) { fields.push(`price = $${paramIndex}`); params.push(data.price); paramIndex++; }
    if (data.level !== undefined) { fields.push(`level = $${paramIndex}`); params.push(data.level); paramIndex++; }
    if (data.status !== undefined) { fields.push(`status = $${paramIndex}`); params.push(data.status); paramIndex++; }
    if (data.isFree !== undefined) { fields.push(`is_free = $${paramIndex}`); params.push(data.isFree); paramIndex++; }
    if (data.thumbnail !== undefined) { fields.push(`thumbnail = $${paramIndex}`); params.push(data.thumbnail); paramIndex++; }

    if (fields.length === 0) throw new NotFoundError('No fields to update');
    fields.push('updated_at = NOW()');
    params.push(id);

    const result = await pool.query(
      `UPDATE courses SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('Course not found');
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM courses WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Course not found');
    return true;
  },

  async getModules(courseId) {
    const result = await pool.query(
      `SELECT cm.*,
              (SELECT COUNT(*) FROM lessons WHERE module_id = cm.id) as lesson_count
       FROM course_modules cm
       WHERE cm.course_id = $1
       ORDER BY cm.sort_order`,
      [courseId]
    );
    return result.rows;
  },

  async createModule(data) {
    const maxOrder = await pool.query(
      'SELECT COALESCE(MAX(sort_order), 0) + 1 as next FROM course_modules WHERE course_id = $1',
      [data.courseId]
    );
    const result = await pool.query(
      `INSERT INTO course_modules (course_id, title, description, sort_order)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [data.courseId, data.title, data.description, maxOrder.rows[0].next]
    );
    return result.rows[0];
  },
};

module.exports = courseService;
