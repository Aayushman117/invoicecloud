require('dotenv').config();
const app = require('./app');
const { testConnection } = require('./config/db');
const initUsersTable = require('./db/initUsersTable');
const initTasksTable = require('./db/initTasksTable');
const initReceiptsTable = require('./db/initReceiptsTable');

const PORT = process.env.PORT || 3000;

async function start() {
  await testConnection();
  await initUsersTable();
  await initTasksTable();
  await initReceiptsTable();
  app.listen(PORT, () => {
    console.log(`[Invoice Cloud] Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('[Invoice Cloud] Failed to start:', err.message);
  process.exit(1);
});
