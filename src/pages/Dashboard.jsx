import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardAPI } from '../api';

const formatDate = (d) =>
  new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

const txBadge = (type) => {
  if (type === 'IN') return 'badge badge-green';
  if (type === 'OUT') return 'badge badge-red';
  return 'badge badge-yellow';
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardAPI
      .getStats()
      .then((res) => setStats(res.data.data))
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading"><div className="spinner" />Loading dashboard...</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Warehouse overview and recent activity</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">📦</div>
          <div>
            <div className="stat-value">{stats.totalProducts}</div>
            <div className="stat-label">Total Products</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">🗂️</div>
          <div>
            <div className="stat-value">{stats.totalCategories}</div>
            <div className="stat-label">Categories</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">📊</div>
          <div>
            <div className="stat-value">{stats.totalQuantity.toLocaleString()}</div>
            <div className="stat-label">Total Items in Stock</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">⚠️</div>
          <div>
            <div className="stat-value">{stats.lowStockCount}</div>
            <div className="stat-label">Low Stock Items</div>
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ gap: '20px' }}>
        {/* Recent Transactions */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontWeight: 700 }}>Recent Transactions</h3>
            <Link to="/transactions" style={{ color: '#3b82f6', fontSize: '0.85rem' }}>View all</Link>
          </div>
          {stats.recentTransactions.length === 0 ? (
            <div className="empty-state"><p>No transactions yet</p></div>
          ) : (
            <div>
              {stats.recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom: '1px solid #f1f5f9',
                  }}
                >
                  <div>
                    <p style={{ fontWeight: 500, fontSize: '0.875rem' }}>{tx.product.name}</p>
                    <p style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                      by {tx.user.name} · {formatDate(tx.createdAt)}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className={txBadge(tx.transactionType)}>{tx.transactionType}</span>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                      {tx.transactionType === 'OUT' ? '-' : '+'}
                      {tx.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Low Stock */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontWeight: 700 }}>Low Stock Alert</h3>
            <Link to="/products" style={{ color: '#3b82f6', fontSize: '0.85rem' }}>View all</Link>
          </div>
          {stats.lowStockProducts.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon">✅</div>
              <p>All products are well stocked!</p>
            </div>
          ) : (
            <div>
              {stats.lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom: '1px solid #f1f5f9',
                  }}
                >
                  <div>
                    <p style={{ fontWeight: 500, fontSize: '0.875rem' }}>{p.name}</p>
                    <p style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                      SKU: {p.sku} · {p.category.name}
                    </p>
                  </div>
                  <span
                    className={`badge ${p.quantity === 0 ? 'badge-red' : 'badge-yellow'}`}
                    style={{ fontSize: '0.85rem' }}
                  >
                    {p.quantity} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
