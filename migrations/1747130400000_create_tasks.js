/**
 * Creates the tasks table for tracking work items tied to a person.
 */
module.exports = {
  name: 'create_tasks',
  up: async (client) => {
    await client.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        title VARCHAR(500) NOT NULL,
        priority VARCHAR(20) NOT NULL DEFAULT 'normal' CHECK (priority IN ('urgent', 'high', 'normal', 'low')),
        status VARCHAR(20) NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'done')),
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      )
    `);

    await client.query(`
      CREATE INDEX IF NOT EXISTS tasks_status_priority_idx ON tasks (status, priority, created_at DESC)
    `);
  }
};
