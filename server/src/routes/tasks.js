const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const {
  listTasks, getTask, createTaskHandler, updateTaskHandler, deleteTaskHandler,
} = require('../controllers/taskController');

router.use(authMiddleware);

router.get('/',     listTasks);
router.post('/',    createTaskHandler);
router.get('/:id',  getTask);
router.put('/:id',  updateTaskHandler);
router.delete('/:id', deleteTaskHandler);

module.exports = router;
