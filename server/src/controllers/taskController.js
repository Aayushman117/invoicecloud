const { getTasksByUser, getTaskById, createTask, updateTask, deleteTask } = require('../models/taskModel');

const VALID_STATUSES = ['draft', 'completed'];

function validateTaskInput({ title, client_name, amount, status }) {
  if (!title || !title.trim()) return 'Title is required';
  if (!client_name || !client_name.trim()) return 'Client name is required';
  if (amount === undefined || amount === null || amount === '') return 'Amount is required';
  if (isNaN(Number(amount)) || Number(amount) <= 0) return 'Amount must be a positive number';
  if (status && !VALID_STATUSES.includes(status)) {
    return `Status must be one of: ${VALID_STATUSES.join(', ')}`;
  }
  return null;
}

async function listTasks(req, res, next) {
  try {
    const tasks = await getTasksByUser(req.user.userId);
    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

async function getTask(req, res, next) {
  try {
    const task = await getTaskById(req.params.id, req.user.userId);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

async function createTaskHandler(req, res, next) {
  try {
    const error = validateTaskInput(req.body);
    if (error) return res.status(422).json({ error });

    const task = await createTask(req.user.userId, req.body);
    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

async function updateTaskHandler(req, res, next) {
  try {
    const error = validateTaskInput(req.body);
    if (error) return res.status(422).json({ error });

    const task = await updateTask(req.params.id, req.user.userId, req.body);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

async function deleteTaskHandler(req, res, next) {
  try {
    const task = await deleteTask(req.params.id, req.user.userId);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { listTasks, getTask, createTaskHandler, updateTaskHandler, deleteTaskHandler };
