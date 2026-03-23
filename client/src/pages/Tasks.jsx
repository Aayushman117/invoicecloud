import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTasks, deleteTask } from '../api/tasks';
import { getReceipts, generateReceipt } from '../api/receipts';

export default function Tasks() {
  const [tasks, setTasks]           = useState([]);
  const [receiptMap, setReceiptMap] = useState({}); // taskId -> receiptId
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([getTasks(), getReceipts()])
      .then(([tasksRes, receiptsRes]) => {
        setTasks(tasksRes.data.tasks);
        const map = {};
        receiptsRes.data.receipts.forEach((r) => { map[r.task_id] = r.id; });
        setReceiptMap(map);
      })
      .catch(() => setError('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  async function handleDelete(id) {
    if (!window.confirm('Delete this task?')) return;
    try {
      await deleteTask(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch {
      setError('Failed to delete task');
    }
  }

  async function handleGenerateReceipt(taskId) {
    try {
      const { data } = await generateReceipt(taskId);
      setReceiptMap((prev) => ({ ...prev, [taskId]: data.receipt.id }));
      navigate(`/receipts/${data.receipt.id}`);
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to generate receipt';
      setError(msg);
    }
  }

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <div className="page-header">
        <h2>Tasks</h2>
        <button onClick={() => navigate('/tasks/new')}>+ New Task</button>
      </div>

      {error && <p className="error">{error}</p>}

      {tasks.length === 0 ? (
        <p className="empty-state">No tasks yet. Create your first task.</p>
      ) : (
        <table className="task-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Client</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Due Date</th>
              <th>Receipt</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((task) => (
              <tr key={task.id}>
                <td>{task.title}</td>
                <td>{task.client_name}</td>
                <td>{Number(task.amount).toFixed(2)} {task.currency}</td>
                <td>
                  <span className={`status-badge status-${task.status}`}>{task.status}</span>
                </td>
                <td>{task.due_date ? new Date(task.due_date).toLocaleDateString() : '—'}</td>
                <td>
                  {task.status === 'completed' && receiptMap[task.id] ? (
                    <button
                      className="btn-secondary"
                      onClick={() => navigate(`/receipts/${receiptMap[task.id]}`)}
                    >
                      View Receipt
                    </button>
                  ) : task.status === 'completed' ? (
                    <button onClick={() => handleGenerateReceipt(task.id)}>
                      Generate Receipt
                    </button>
                  ) : (
                    <span style={{ color: '#9ca3af', fontSize: '0.85rem' }}>—</span>
                  )}
                </td>
                <td className="actions">
                  <button onClick={() => navigate(`/tasks/${task.id}/edit`)}>Edit</button>
                  <button className="btn-danger" onClick={() => handleDelete(task.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

    </div>
  );
}
