const { pool } = require('../config/db');

async function getReceiptsByUser(userId) {
  const { rows } = await pool.query(
    `SELECT
       r.id, r.receipt_number, r.issue_date, r.payment_status,
       r.task_id, r.created_at,
       t.title        AS task_title,
       t.client_name,
       t.amount,
       t.currency
     FROM receipts r
     JOIN tasks t ON r.task_id = t.id
     WHERE r.user_id = $1
     ORDER BY r.created_at DESC`,
    [userId]
  );
  return rows;
}

async function getReceiptById(id, userId) {
  const { rows } = await pool.query(
    `SELECT
       r.id, r.receipt_number, r.issue_date, r.payment_status,
       r.stripe_session_id, r.paid_at,
       r.task_id, r.user_id, r.created_at, r.updated_at,
       t.title        AS task_title,
       t.description  AS task_description,
       t.client_name,
       t.client_email,
       t.category,
       t.amount,
       t.currency,
       t.completion_date
     FROM receipts r
     JOIN tasks t ON r.task_id = t.id
     WHERE r.id = $1 AND r.user_id = $2`,
    [id, userId]
  );
  return rows[0] || null;
}

async function getReceiptByTaskId(taskId, userId) {
  const { rows } = await pool.query(
    `SELECT id FROM receipts WHERE task_id = $1 AND user_id = $2`,
    [taskId, userId]
  );
  return rows[0] || null;
}

async function createReceipt({ userId, taskId, receiptNumber, issueDate }) {
  const { rows } = await pool.query(
    `INSERT INTO receipts (user_id, task_id, receipt_number, issue_date)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [userId, taskId, receiptNumber, issueDate]
  );
  return rows[0];
}

async function setStripeSession(receiptId, sessionId) {
  await pool.query(
    `UPDATE receipts SET stripe_session_id = $1, updated_at = NOW() WHERE id = $2`,
    [sessionId, receiptId]
  );
}

async function updatePaymentStatus(receiptId) {
  await pool.query(
    `UPDATE receipts SET payment_status = 'paid', paid_at = NOW(), updated_at = NOW() WHERE id = $1 AND payment_status <> 'paid'`,
    [receiptId]
  );
}

module.exports = {
  getReceiptsByUser,
  getReceiptById,
  getReceiptByTaskId,
  createReceipt,
  setStripeSession,
  updatePaymentStatus,
};
