/**
 * Owns: all queries against the commitments table.
 * Does NOT own: routing, request/response handling, or business rules.
 */
const pool = require('./index');

async function getAllCommitments() {
  const res = await pool.query(`
    SELECT id, title, description, due_date, status, made_by, created_at
    FROM commitments
    ORDER BY
      CASE status WHEN 'pending' THEN 0 WHEN 'missed' THEN 1 ELSE 2 END,
      due_date ASC NULLS LAST,
      created_at DESC
  `);
  return res.rows;
}

async function createCommitment({ title, description, due_date, made_by = 'christophe' }) {
  const res = await pool.query(
    `INSERT INTO commitments (title, description, due_date, made_by)
     VALUES ($1, $2, $3, $4) RETURNING *`,
    [title, description || null, due_date || null, made_by]
  );
  return res.rows[0];
}

async function updateCommitmentStatus(id, status) {
  const res = await pool.query(
    `UPDATE commitments SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
    [status, id]
  );
  return res.rows[0] || null;
}

async function deleteCommitment(id) {
  await pool.query(`DELETE FROM commitments WHERE id = $1`, [id]);
}

async function getCommitmentStats() {
  const res = await pool.query(`
    SELECT
      COUNT(*) FILTER (WHERE status = 'pending') AS pending_count,
      COUNT(*) FILTER (WHERE status = 'delivered') AS delivered_count,
      COUNT(*) FILTER (WHERE status = 'missed') AS missed_count,
      COUNT(*) FILTER (WHERE status = 'pending' AND due_date < CURRENT_DATE) AS overdue_count
    FROM commitments
  `);
  return res.rows[0];
}

module.exports = {
  getAllCommitments,
  createCommitment,
  updateCommitmentStatus,
  deleteCommitment,
  getCommitmentStats
};
