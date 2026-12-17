const mysql = require('mysql2/promise');

const REQUIRED_DB_ENV = ['DB_HOST', 'DB_USER', 'DB_NAME'];

function getMissingDbEnv() {
  return REQUIRED_DB_ENV.filter((key) => !process.env[key] || !process.env[key].trim());
}

function isDbConfigured() {
  return getMissingDbEnv().length === 0;
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  namedPlaceholders: false,
});

/**
 * Execute a parameterized SQL query using mysql2/promise prepared statements.
 * @param {string} sql
 * @param {Array} params
 * @returns {Promise<[any, any]>}
 */
async function query(sql, params = []) {
  if (!isDbConfigured()) {
    const missing = getMissingDbEnv().join(', ');
    const error = new Error(`Database configuration is incomplete. Missing: ${missing}`);
    error.statusCode = 503;
    error.code = 'DB_NOT_CONFIGURED';
    throw error;
  }

  return pool.execute(sql, params);
}

/**
 * Verify MySQL connectivity using a lightweight query.
 * @returns {Promise<{ connected: boolean, error?: string }>}
 */
async function testConnection() {
  if (!isDbConfigured()) {
    return {
      connected: false,
      error: `Missing environment variables: ${getMissingDbEnv().join(', ')}`,
    };
  }

  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    return { connected: true };
  } catch (err) {
    return {
      connected: false,
      error: err.message || err.code || 'Unable to connect to MySQL',
    };
  }
}

module.exports = {
  pool,
  query,
  testConnection,
  isDbConfigured,
  getMissingDbEnv,
};
