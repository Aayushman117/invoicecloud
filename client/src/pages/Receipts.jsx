import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getReceipts } from '../api/receipts';

export default function Receipts() {
  const [receipts, setReceipts] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    getReceipts()
      .then(({ data }) => setReceipts(data.receipts))
      .catch(() => setError('Failed to load receipts'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <div className="page-header">
        <h2>Receipts</h2>
      </div>

      {error && <p className="error">{error}</p>}

      {receipts.length === 0 ? (
        <p className="empty-state">
          No receipts yet. Mark a task as completed and generate a receipt from the Tasks page.
        </p>
      ) : (
        <table className="task-table">
          <thead>
            <tr>
              <th>Receipt #</th>
              <th>Task</th>
              <th>Client</th>
              <th>Amount</th>
              <th>Issue Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {receipts.map((r) => (
              <tr key={r.id}>
                <td><code>{r.receipt_number}</code></td>
                <td>{r.task_title}</td>
                <td>{r.client_name}</td>
                <td>{Number(r.amount).toFixed(2)} {r.currency}</td>
                <td>{new Date(r.issue_date).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge status-${r.payment_status}`}>
                    {r.payment_status}
                  </span>
                </td>
                <td>
                  <button onClick={() => navigate(`/receipts/${r.id}`)}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

    </div>
  );
}
