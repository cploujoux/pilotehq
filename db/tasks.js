/**
 * Owns: all queries against the tasks table.
 * Does NOT own: routing, request/response handling, or business rules.
 */
const pool = require('./index');

async function getAllTasks() {
  const res = await pool.query(`
    SELECT id, title, priority, status, created_at
    FROM tasks
    ORDER BY
      CASE status WHEN 'open' THEN 0 ELSE 1 END,
      CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 WHEN 'normal' THEN 2 ELSE 3 END,
      created_at DESC
  `);
  return res.rows;
}

async function createTask({ title, priority = 'normal' }) {
  const res = await pool.query(
    `INSERT INTO tasks (title, priority) VALUES ($1, $2) RETURNING *`,
    [title, priority]
  );
  return res.rows[0];
}

async function completeTask(id) {
  const res = await pool.query(
    `UPDATE tasks SET status = 'done', updated_at = NOW() WHERE id = $1 RETURNING *`,
    [id]
  );
  return res.rows[0] || null;
}

async function deleteTask(id) {
  await pool.query(`DELETE FROM tasks WHERE id = $1`, [id]);
}

async function getTaskStats() {
  const res = await pool.query(`
    SELECT
      COUNT(*) FILTER (WHERE status = 'open') AS open_count,
      COUNT(*) FILTER (WHERE status = 'done') AS done_count,
      COUNT(*) FILTER (WHERE status = 'open' AND priority = 'urgent') AS urgent_count
    FROM tasks
  `);
  return res.rows[0];
}

module.exports = { getAllTasks, createTask, completeTask, deleteTask, getTaskStats };
