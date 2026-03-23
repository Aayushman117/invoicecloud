const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const { generateFromTask, listReceipts, getReceipt, downloadReceiptPdf } = require('../controllers/receiptController');

router.use(authMiddleware);

router.post('/from-task/:taskId', generateFromTask);
router.get('/',                   listReceipts);
router.get('/:id/pdf',            downloadReceiptPdf);
router.get('/:id',                getReceipt);

module.exports = router;
