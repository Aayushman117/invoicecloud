const { pool } = require('../config/db');

async function initTasksTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tasks (
      id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      title           VARCHAR(255) NOT NULL,
      description     TEXT,
      client_name     VARCHAR(255) NOT NULL,
      client_email    VARCHAR(255),
      category        VARCHAR(100),
      amount          NUMERIC(10,2) NOT NULL,
      currency        VARCHAR(10) NOT NULL DEFAULT 'USD',
      due_date        DATE,
      completion_date DATE,
      status          VARCHAR(50) NOT NULL DEFAULT 'draft',
      created_at      TIMESTAMPTZ DEFAULT NOW(),
      updated_at      TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
  `);
  console.log('[DB] Tasks table ready');
}

module.exports = initTasksTable;
