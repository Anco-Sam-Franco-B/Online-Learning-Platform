const fs = require('fs');
const path = require('path');
const pool = require('../backend/src/config/db');

async function run() {
  try {
    const schema = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');
    console.log('Running schema...');
    await pool.query(schema);
    console.log('Schema applied successfully!');

    const seed = fs.readFileSync(path.join(__dirname, '../database/seed.sql'), 'utf8');
    console.log('Running seed...');
    await pool.query(seed);
    console.log('Seed data inserted successfully!');

    const tables = await pool.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name"
    );
    console.log('Tables created:', tables.rows.length);
    tables.rows.forEach((t) => console.log(' -', t.table_name));

    const roles = await pool.query('SELECT name FROM roles');
    console.log('Roles:', roles.rows.map((r) => r.name).join(', '));

    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Error:', err.message);
    if (err.position) {
      const schema = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');
      const pos = parseInt(err.position);
      console.log('Context:', schema.substring(Math.max(0, pos - 300), pos + 300));
    }
    await pool.end();
    process.exit(1);
  }
}
run();
