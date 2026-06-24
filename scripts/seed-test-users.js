const bcrypt = require('../backend/node_modules/bcryptjs');
const pool = require('../backend/src/config/db');

const users = [
  { email: 'admin@lms.com', firstName: 'Admin', lastName: 'User', role: 'super_admin' },
  { email: 'teacher@lms.com', firstName: 'Teacher', lastName: 'User', role: 'teacher' },
  { email: 'student@lms.com', firstName: 'Student', lastName: 'User', role: 'student' },
  { email: 'parent@lms.com', firstName: 'Parent', lastName: 'User', role: 'parent' },
];

async function seed() {
  const passwordHash = await bcrypt.hash('Password123!', 12);

  for (const u of users) {
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [u.email]);
    if (existing.rows.length > 0) {
      await pool.query('UPDATE users SET password_hash = $1, is_locked = false, failed_attempts = 0 WHERE email = $2', [passwordHash, u.email]);
      console.log(`Updated: ${u.email}`);
    } else {
      const result = await pool.query(
        `INSERT INTO users (email, password_hash, first_name, last_name, is_verified)
         VALUES ($1, $2, $3, $4, true) RETURNING id`,
        [u.email, passwordHash, u.firstName, u.lastName]
      );
      const userId = result.rows[0].id;
      const roleRes = await pool.query('SELECT id FROM roles WHERE name = $1', [u.role]);
      if (roleRes.rows.length > 0) {
        await pool.query('INSERT INTO user_roles (user_id, role_id) VALUES ($1, $2)', [userId, roleRes.rows[0].id]);
      }
      if (u.role === 'teacher') await pool.query('INSERT INTO teachers (user_id) VALUES ($1)', [userId]).catch(() => {});
      if (u.role === 'student') await pool.query('INSERT INTO students (user_id) VALUES ($1)', [userId]).catch(() => {});
      if (u.role === 'parent') await pool.query('INSERT INTO parents (user_id) VALUES ($1)', [userId]).catch(() => {});
      console.log(`Created: ${u.email}`);
    }
  }

  console.log('\nTest users ready:');
  console.log('  admin@lms.com    / Password123!  (super_admin)');
  console.log('  teacher@lms.com  / Password123!  (teacher)');
  console.log('  student@lms.com  / Password123!  (student)');
  console.log('  parent@lms.com   / Password123!  (parent)');

  await pool.end();
}

seed().catch(e => { console.error(e); process.exit(1); });
