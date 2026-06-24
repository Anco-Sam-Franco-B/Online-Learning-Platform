const pool = require('../config/db');
const { NotFoundError } = require('../utils/errors');

const settingsService = {
  async getAll() {
    const result = await pool.query('SELECT * FROM settings ORDER BY group_name, key');
    return result.rows;
  },

  async getByGroup(group) {
    const result = await pool.query('SELECT * FROM settings WHERE group_name = $1 ORDER BY key', [group]);
    return result.rows;
  },

  async update(key, value) {
    const result = await pool.query(
      'UPDATE settings SET value = $1 WHERE key = $2 RETURNING *',
      [value, key]
    );
    if (result.rows.length === 0) throw new NotFoundError('Setting not found');
    return result.rows[0];
  },
};

module.exports = settingsService;
