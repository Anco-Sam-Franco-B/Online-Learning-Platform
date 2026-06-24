const app = require('./src/app');
const config = require('./src/config/env');
const logger = require('./src/utils/logger');
const pool = require('./src/config/db');

async function start() {
  try {
    const client = await pool.connect();
    logger.info('Connected to PostgreSQL database');
    client.release();

    app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
      console.log(`🚀 LMS API running at http://localhost:${config.port}/api/v1`);
    });
  } catch (err) {
    logger.error('Failed to start server', { error: err.message });
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
}

start();
