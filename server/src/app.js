
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');
const { testConnection } = require('./config/db');
const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const receiptRoutes = require('./routes/receipts');
const paymentRoutes = require('./routes/payments');
const { handleWebhook } = require('./controllers/paymentController');

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));

// Webhook must receive the raw body before express.json() parses it
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), handleWebhook);

app.use(express.json());

app.get('/api/health', async (req, res) => {
  try {
    await testConnection();
    res.json({ status: 'ok', project: 'Invoice Cloud', db: 'connected' });
  } catch (err) {
    res.json({ status: 'ok', project: 'Invoice Cloud', db: 'error', detail: err.message });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/receipts', receiptRoutes);
app.use('/api/payments', paymentRoutes);

// Global error handler — must be last
app.use(errorHandler);

module.exports = app;
