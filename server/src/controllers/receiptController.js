const crypto = require('crypto');
const { getTaskById } = require('../models/taskModel');
const {
  getReceiptsByUser,
  getReceiptById,
  getReceiptByTaskId,
  createReceipt,
} = require('../models/receiptModel');
const generateReceiptPdf = require('../utils/generateReceiptPdf');

function generateReceiptNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `RCPT-${date}-${suffix}`;
}

async function generateFromTask(req, res, next) {
  try {
    const { taskId } = req.params;
    const userId = req.user.userId;

    const task = await getTaskById(taskId, userId);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (task.status !== 'completed') {
      return res.status(422).json({ error: 'Task must be completed before generating a receipt' });
    }

    const existing = await getReceiptByTaskId(taskId, userId);
    if (existing) {
      return res.status(409).json({ error: 'A receipt already exists for this task', receiptId: existing.id });
    }

    const receiptNumber = generateReceiptNumber();
    const issueDate = new Date().toISOString().slice(0, 10);

    const receipt = await createReceipt({ userId, taskId, receiptNumber, issueDate });
    res.status(201).json({ receipt });
  } catch (err) {
    next(err);
  }
}

async function listReceipts(req, res, next) {
  try {
    const receipts = await getReceiptsByUser(req.user.userId);
    res.json({ receipts });
  } catch (err) {
    next(err);
  }
}

async function getReceipt(req, res, next) {
  try {
    const receipt = await getReceiptById(req.params.id, req.user.userId);
    if (!receipt) {
      return res.status(404).json({ error: 'Receipt not found' });
    }
    res.json({ receipt });
  } catch (err) {
    next(err);
  }
}

async function downloadReceiptPdf(req, res, next) {
  try {
    const receipt = await getReceiptById(req.params.id, req.user.userId);
    if (!receipt) return res.status(404).json({ error: 'Receipt not found' });

    // Set headers only after ownership is confirmed
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="receipt-${receipt.receipt_number}.pdf"`);

    generateReceiptPdf(receipt, res);
  } catch (err) {
    if (res.headersSent) {
      console.error('[PDF] Error after streaming started:', err.message);
      if (!res.writableEnded) res.destroy();
    } else {
      next(err);
    }
  }
}

module.exports = { generateFromTask, listReceipts, getReceipt, downloadReceiptPdf };
