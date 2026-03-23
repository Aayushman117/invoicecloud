import React, { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { getReceipt, downloadReceiptPdf } from '../api/receipts';
import { createCheckoutSession } from '../api/payments';

export default function ReceiptDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const returnedFromStripe = !!searchParams.get('session_id');

  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [checkoutUrl, setCheckoutUrl] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfError, setPdfError] = useState('');

  useEffect(() => {
    getReceipt(id)
      .then(({ data }) => setReceipt(data.receipt))
      .catch(() => setError('Receipt not found'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDownloadPdf() {
    setPdfLoading(true);
    setPdfError('');
    try {
      const { data } = await downloadReceiptPdf(id);
      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${receipt.receipt_number}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setPdfError('Failed to download PDF');
    } finally {
      setPdfLoading(false);
    }
  }

  async function handlePay() {
    setCheckoutLoading(true);
    setCheckoutError('');
    try {
      const { data } = await createCheckoutSession(id);
      setCheckoutUrl(data.checkoutUrl);
    } catch (err) {
      setCheckoutError(err.response?.data?.error || 'Failed to start checkout');
    } finally {
      setCheckoutLoading(false);
    }
  }

  if (loading) return <div className="container"><p>Loading...</p></div>;
  if (error)   return <div className="container"><p className="error">{error}</p></div>;

  const r = receipt;
  const isPaid = r.payment_status === 'paid';

  return (
    <div className="container">
      <div className="page-header">
        <h2>Receipt</h2>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button onClick={handleDownloadPdf} disabled={pdfLoading} className="btn btn-primary">
            {pdfLoading ? 'Generating…' : 'Download PDF'}
          </button>
          <Link to="/receipts">← All Receipts</Link>
        </div>
      </div>
      {pdfError && <p className="error">{pdfError}</p>}

      {returnedFromStripe && !isPaid && (
        <div className="alert alert-info">
          Payment submitted — confirmation may take a moment.
        </div>
      )}

      <div className="receipt-card">
        <div className="receipt-header">
          <div>
            <h1>Invoice Cloud</h1>
            <p className="receipt-subtitle">Receipt</p>
          </div>
          <div className="receipt-meta">
            <p><strong>{r.receipt_number}</strong></p>
            <p>Issued: {new Date(r.issue_date).toLocaleDateString()}</p>
            <span className={`status-badge status-${r.payment_status}`}>
              {r.payment_status}
            </span>
          </div>
        </div>

        {isPaid && r.paid_at && (
          <div className="paid-confirmation">
            Payment confirmed on {new Date(r.paid_at).toLocaleDateString()}
          </div>
        )}

        <div className="receipt-section">
          <h3>Client</h3>
          <p>{r.client_name}</p>
          {r.client_email && <p>{r.client_email}</p>}
        </div>

        <div className="receipt-section">
          <h3>Service Details</h3>
          <table className="receipt-table">
            <thead>
              <tr>
                <th>Description</th>
                <th>Category</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <strong>{r.task_title}</strong>
                  {r.task_description && (
                    <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      {r.task_description}
                    </p>
                  )}
                </td>
                <td>{r.category || '—'}</td>
                <td>{Number(r.amount).toFixed(2)} {r.currency}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="receipt-total">
          <span>Total</span>
          <strong>{Number(r.amount).toFixed(2)} {r.currency}</strong>
        </div>

        {r.completion_date && (
          <p className="receipt-footer">
            Work completed: {new Date(r.completion_date).toLocaleDateString()}
          </p>
        )}
      </div>

      {!isPaid && (
        <div className="pay-section">
          {!checkoutUrl ? (
            <>
              <button onClick={handlePay} disabled={checkoutLoading} className="btn btn-primary">
                {checkoutLoading ? 'Preparing checkout…' : 'Pay Now'}
              </button>
              {checkoutError && <p className="error">{checkoutError}</p>}
            </>
          ) : (
            <div className="qr-block">
              <p>Scan to pay or open the checkout link:</p>
              <QRCodeSVG value={checkoutUrl} size={180} />
              <a href={checkoutUrl} target="_blank" rel="noreferrer" className="btn btn-primary">
                Open Stripe Checkout
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
