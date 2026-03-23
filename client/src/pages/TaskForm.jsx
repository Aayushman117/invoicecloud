import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getTask, createTask, updateTask } from '../api/tasks';

const EMPTY_FORM = {
  title: '',
  description: '',
  client_name: '',
  client_email: '',
  category: '',
  amount: '',
  currency: 'USD',
  due_date: '',
  completion_date: '',
  status: 'draft',
};

export default function TaskForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    getTask(id)
      .then(({ data }) => {
        const t = data.task;
        setForm({
          title:           t.title || '',
          description:     t.description || '',
          client_name:     t.client_name || '',
          client_email:    t.client_email || '',
          category:        t.category || '',
          amount:          t.amount || '',
          currency:        t.currency || 'USD',
          due_date:        t.due_date ? t.due_date.slice(0, 10) : '',
          completion_date: t.completion_date ? t.completion_date.slice(0, 10) : '',
          status:          t.status || 'draft',
        });
      })
      .catch(() => setError('Failed to load task'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      if (isEdit) {
        await updateTask(id, form);
      } else {
        await createTask(form);
      }
      navigate('/tasks');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save task');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="container"><p>Loading...</p></div>;

  return (
    <div className="container">
      <h2>{isEdit ? 'Edit Task' : 'New Task'}</h2>

      {error && <p className="error">{error}</p>}

      <form className="task-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title *</label>
          <input name="title" value={form.title} onChange={handleChange} required />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={3} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Client Name *</label>
            <input name="client_name" value={form.client_name} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Client Email</label>
            <input name="client_email" type="email" value={form.client_email} onChange={handleChange} />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Category</label>
            <input name="category" value={form.category} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Status</label>
            <select name="status" value={form.status} onChange={handleChange}>
              <option value="draft">Draft</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Amount *</label>
            <input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={handleChange} required />
          </div>
          <div className="form-group">
            <label>Currency</label>
            <select name="currency" value={form.currency} onChange={handleChange}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
              <option value="CAD">CAD</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Due Date</label>
            <input name="due_date" type="date" value={form.due_date} onChange={handleChange} />
          </div>
          <div className="form-group">
            <label>Completion Date</label>
            <input name="completion_date" type="date" value={form.completion_date} onChange={handleChange} />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Update Task' : 'Create Task'}
          </button>
          <button type="button" className="btn-secondary" onClick={() => navigate('/tasks')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
