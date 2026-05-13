/**
 * Creates the commitments table for tracking promises with deadlines.
 */
module.exports = {
  name: 'create_commitments',
  up: async (client) => {
    await client.query(`
      CREATE TABLE IF NOT EXISTS commitments (
        id SERIAL PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        description TEXT,
        due_date DATE,
        status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'delivered', 'missed')),
        made_by VARCHAR(20) NOT NULL DEFAULT 'christophe' CHECK (made_by IN ('christophe', 'charles')),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS commitments_status_idx ON commitments (status, due_date ASC)
    `);
  }
};
