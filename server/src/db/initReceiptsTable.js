const { pool } = require('../config/db');

async function initReceiptsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS receipts (
      id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      task_id        UUID NOT NULL UNIQUE REFERENCES tasks(id) ON DELETE RESTRICT,
      receipt_number VARCHAR(50) NOT NULL UNIQUE,
      issue_date     DATE NOT NULL DEFAULT CURRENT_DATE,
      payment_status VARCHAR(50) NOT NULL DEFAULT 'unpaid',
      created_at     TIMESTAMPTZ DEFAULT NOW(),
      updated_at     TIMESTAMPTZ DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_receipts_user_id ON receipts(user_id);
  `);

  await pool.query(`
    ALTER TABLE receipts ADD COLUMN IF NOT EXISTS stripe_session_id VARCHAR(255);
    ALTER TABLE receipts ADD COLUMN IF NOT EXISTS paid_at TIMESTAMPTZ;
  `);

  console.log('[DB] Receipts table ready');
}

module.exports = initReceiptsTable;
