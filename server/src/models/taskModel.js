const { pool } = require('../config/db');

async function getTasksByUser(userId) {
  const { rows } = await pool.query(
    `SELECT * FROM tasks WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId]
  );
  return rows;
}

async function getTaskById(id, userId) {
  const { rows } = await pool.query(
    `SELECT * FROM tasks WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  return rows[0] || null;
}

async function createTask(userId, fields) {
  const {
    title, description, client_name, client_email,
    category, amount, currency, due_date, completion_date, status,
  } = fields;

  const { rows } = await pool.query(
    `INSERT INTO tasks
      (user_id, title, description, client_name, client_email,
       category, amount, currency, due_date, completion_date, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
     RETURNING *`,
    [
      userId, title, description || null, client_name, client_email || null,
      category || null, amount, currency || 'USD',
      due_date || null, completion_date || null, status || 'draft',
    ]
  );
  return rows[0];
}

async function updateTask(id, userId, fields) {
  const {
    title, description, client_name, client_email,
    category, amount, currency, due_date, completion_date, status,
  } = fields;

  const { rows } = await pool.query(
    `UPDATE tasks
     SET title = $1, description = $2, client_name = $3, client_email = $4,
         category = $5, amount = $6, currency = $7, due_date = $8,
         completion_date = $9, status = $10, updated_at = NOW()
     WHERE id = $11 AND user_id = $12
     RETURNING *`,
    [
      title, description || null, client_name, client_email || null,
      category || null, amount, currency || 'USD',
      due_date || null, completion_date || null, status,
      id, userId,
    ]
  );
  return rows[0] || null;
}

async function deleteTask(id, userId) {
  const { rows } = await pool.query(
    `DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *`,
    [id, userId]
  );
  return rows[0] || null;
}

module.exports = { getTasksByUser, getTaskById, createTask, updateTask, deleteTask };
