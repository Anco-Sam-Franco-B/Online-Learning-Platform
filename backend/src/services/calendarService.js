const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const calendarService = {
  async create(data) {
    const result = await pool.query(
      `INSERT INTO calendar_events (user_id, title, description, event_date, end_date, event_type, location, is_all_day, color)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [data.userId, data.title, data.description, data.eventDate, data.endDate, data.eventType || 'general', data.location, data.isAllDay || false, data.color || '#3788d8']
    );
    return result.rows[0];
  },

  async findById(id) {
    const result = await pool.query('SELECT * FROM calendar_events WHERE id = $1', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Event not found');
    return result.rows[0];
  },

  async findByUser(userId, startDate, endDate) {
    const result = await pool.query(
      `SELECT * FROM calendar_events
       WHERE user_id = $1
         AND event_date >= $2
         AND (end_date IS NULL OR end_date <= $3)
       ORDER BY event_date ASC`,
      [userId, startDate, endDate]
    );
    return result.rows;
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    let paramIndex = 1;

    ['title', 'description', 'eventDate', 'endDate', 'eventType', 'location', 'isAllDay', 'color'].forEach(f => {
      if (data[f] !== undefined) {
        const dbField = f.replace(/([A-Z])/g, '_$1').toLowerCase();
        fields.push(`${dbField} = $${paramIndex}`);
        params.push(data[f]);
        paramIndex++;
      }
    });

    if (fields.length === 0) throw new NotFoundError('No fields to update');
    fields.push('updated_at = NOW()');
    params.push(id);

    const result = await pool.query(
      `UPDATE calendar_events SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      params
    );
    if (result.rows.length === 0) throw new NotFoundError('Event not found');
    return result.rows[0];
  },

  async delete(id) {
    const result = await pool.query('DELETE FROM calendar_events WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) throw new NotFoundError('Event not found');
    return true;
  },
};

module.exports = calendarService;
