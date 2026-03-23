import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getTasks } from '../api/tasks';
import { getReceipts } from '../api/receipts';

export default function Dashboard() {
  const { user } = useAuth();

  const [tasks, setTasks]       = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading]   = useState(true);

  useEffect(() => {
    Promise.all([getTasks(), getReceipts()])
      .then(([tasksRes, receiptsRes]) => {
        setTasks(tasksRes.data.tasks);
        setReceipts(receiptsRes.data.receipts);
      })
      .finally(() => setLoading(false));
  }, []);

  const completedTasks  = tasks.filter(t => t.status === 'completed').length;
  const paidReceipts    = receipts.filter(r => r.payment_status === 'paid').length;
  const unpaidReceipts  = receipts.filter(r => r.payment_status === 'unpaid').length;
  const recentReceipts  = receipts.slice(0, 3);

  return (
    <div className="container">
      <div className="dashboard-welcome">
        <h2>Dashboard</h2>
        <p>Welcome back, {user?.name}</p>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <>
          <div className="summary-cards">
            <div className="summary-card">
              <div className="summary-card-value">{tasks.length}</div>
              <div className="summary-card-label">Total Tasks</div>
            </div>
            <div className="summary-card">
              <div className="summary-card-value">{completedTasks}</div>
              <div className="summary-card-label">Completed Tasks</div>
            </div>
            <div className="summary-card">
              <div className="summary-card-value">{receipts.length}</div>
              <div className="summary-card-label">Total Receipts</div>
            </div>
            <div className="summary-card">
              <div className="summary-card-value">{paidReceipts}</div>
              <div className="summary-card-label">Paid</div>
            </div>
            <div className="summary-card">
              <div className="summary-card-value">{unpaidReceipts}</div>
              <div className="summary-card-label">Unpaid</div>
            </div>
          </div>

          <div className="dashboard-actions">
            <Link to="/tasks"><button>My Tasks</button></Link>
            <Link to="/receipts"><button className="btn-secondary">My Receipts</button></Link>
          </div>

          {recentReceipts.length > 0 && (
            <div className="recent-section">
              <h3>Recent Receipts</h3>
              <table className="task-table">
                <thead>
                  <tr>
                    <th>Receipt #</th>
                    <th>Client</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {recentReceipts.map(r => (
                    <tr key={r.id}>
                      <td><code>{r.receipt_number}</code></td>
                      <td>{r.client_name}</td>
                      <td>{Number(r.amount).toFixed(2)} {r.currency}</td>
                      <td>
                        <span className={`status-badge status-${r.payment_status}`}>
                          {r.payment_status}
                        </span>
                      </td>
                      <td><Link to={`/receipts/${r.id}`}>View →</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div style={{ marginTop: '0.75rem' }}>
                <Link to="/receipts">View all receipts →</Link>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
