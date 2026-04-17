import { useEffect, useState } from 'react';
import { transactionsAPI, productsAPI } from '../api';

const TYPE_LABELS = { IN: 'Stock In', OUT: 'Stock Out', ADJUST: 'Adjustment' };
const TYPE_BADGE = { IN: 'badge-green', OUT: 'badge-red', ADJUST: 'badge-yellow' };

const fmt = (d) => new Date(d).toLocaleString('en-US', {
  year: 'numeric', month: 'short', day: 'numeric',
  hour: '2-digit', minute: '2-digit'
});

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ productId: '', transactionType: 'IN', quantity: '1', note: '' });
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');
  const LIMIT = 20;

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await transactionsAPI.getAll({ type: filterType || undefined, page, limit: LIMIT });
      setTransactions(res.data.transactions);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [filterType, page]);

  useEffect(() => {
    productsAPI.getAll({ limit: 100 }).then((res) => setProducts(res.data.products));
  }, []);

  const validate = () => {
    const errs = {};
    if (!form.productId) errs.productId = 'Product is required';
    if (!form.quantity || Number(form.quantity) < 1) errs.quantity = 'Quantity must be at least 1';
    return errs;
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaving(true);
    setServerError('');
    try {
      await transactionsAPI.create(form);
      setModal(false);
      setForm({ productId: '', transactionType: 'IN', quantity: '1', note: '' });
      setPage(1);
      fetchTransactions();
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to create transaction');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p>{total} total transactions</p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => { setServerError(''); setFormErrors({}); setModal(true); }}
        >
          + New Transaction
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <select
            className="form-control"
            style={{ maxWidth: '200px' }}
            value={filterType}
            onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
          >
            <option value="">All Types</option>
            <option value="IN">Stock In</option>
            <option value="OUT">Stock Out</option>
            <option value="ADJUST">Adjustment</option>
          </select>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" />Loading transactions...</div>
        ) : transactions.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">🔄</div>
            <p>No transactions found</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>Type</th>
                    <th>Quantity</th>
                    <th>Note</th>
                    <th>Created By</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx) => (
                    <tr key={tx.id}>
                      <td style={{ color: '#94a3b8' }}>{tx.id}</td>
                      <td>
                        <p style={{ fontWeight: 500 }}>{tx.product.name}</p>
                        <p style={{ color: '#94a3b8', fontSize: '0.78rem' }}>SKU: {tx.product.sku}</p>
                      </td>
                      <td>
                        <span className={`badge ${TYPE_BADGE[tx.transactionType]}`}>
                          {TYPE_LABELS[tx.transactionType]}
                        </span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 600 }}>
                          {tx.transactionType === 'OUT' ? '-' : '+'}
                          {tx.quantity}
                        </span>
                      </td>
                      <td style={{ color: '#64748b' }}>{tx.note || '—'}</td>
                      <td>{tx.user.name}</td>
                      <td style={{ color: '#64748b', fontSize: '0.85rem' }}>{fmt(tx.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pages > 1 && (
              <div className="pagination">
                <span>Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total}</span>
                <div className="pagination-btns">
                  <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
                  <button className="btn btn-secondary btn-sm" disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* New Transaction Modal */}
      {modal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>New Transaction</h3>
              <button className="modal-close" onClick={() => setModal(false)}>×</button>
            </div>
            {serverError && <div className="alert alert-error">{serverError}</div>}
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Product *</label>
                <select
                  className={`form-control ${formErrors.productId ? 'error' : ''}`}
                  value={form.productId}
                  onChange={(e) => setForm({ ...form, productId: e.target.value })}
                >
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} (SKU: {p.sku}) — Stock: {p.quantity}
                    </option>
                  ))}
                </select>
                {formErrors.productId && <p className="form-error">{formErrors.productId}</p>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Transaction Type *</label>
                  <select
                    className="form-control"
                    value={form.transactionType}
                    onChange={(e) => setForm({ ...form, transactionType: e.target.value })}
                  >
                    <option value="IN">Stock In</option>
                    <option value="OUT">Stock Out</option>
                    <option value="ADJUST">Adjustment (set absolute qty)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">
                    Quantity * {form.transactionType === 'ADJUST' ? '(new total)' : ''}
                  </label>
                  <input
                    className={`form-control ${formErrors.quantity ? 'error' : ''}`}
                    type="number"
                    min="1"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  />
                  {formErrors.quantity && <p className="form-error">{formErrors.quantity}</p>}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Note</label>
                <input
                  className="form-control"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  placeholder="Optional note"
                />
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Processing...' : 'Create Transaction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
