/**
 * Owns: database pool construction. Single Pool instance for the entire app.
 * Does NOT own: query logic — that lives in entity-specific files.
 */
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost') ? false : { rejectUnauthorized: false }
});

module.exports = pool;
