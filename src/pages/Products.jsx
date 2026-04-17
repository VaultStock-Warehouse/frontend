import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { productsAPI, getImageUrl } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Products() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const LIMIT = 15;

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await productsAPI.getAll({ search, page, limit: LIMIT });
      setProducts(res.data.products);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await productsAPI.delete(deleteId);
      setDeleteId(null);
      fetchProducts();
    } catch {
      alert('Failed to delete product');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Products</h1>
          <p>{total} products in inventory</p>
        </div>
        {isAdmin && (
          <Link to="/products/new" className="btn btn-primary">
            + Add Product
          </Link>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <input
            className="search-input"
            type="text"
            placeholder="Search by name, SKU..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" />Loading products...</div>
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📦</div>
            <p>No products found</p>
          </div>
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Status</th>
                    {isAdmin && <th>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {p.imagePath ? (
                            <img
                              src={getImageUrl(p.imagePath)}
                              alt={p.name}
                              className="product-img"
                            />
                          ) : (
                            <div className="product-img-placeholder">📦</div>
                          )}
                          <div>
                            <p style={{ fontWeight: 500 }}>{p.name}</p>
                            {p.description && (
                              <p style={{ color: '#94a3b8', fontSize: '0.78rem' }}>
                                {p.description.slice(0, 40)}
                                {p.description.length > 40 ? '...' : ''}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td>
                        <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: '4px', fontSize: '0.82rem' }}>
                          {p.sku}
                        </code>
                      </td>
                      <td>
                        <span className="badge badge-blue">{p.category.name}</span>
                      </td>
                      <td style={{ fontWeight: 600 }}>{p.quantity}</td>
                      <td>${parseFloat(p.unitPrice).toFixed(2)}</td>
                      <td>
                        {p.quantity === 0 ? (
                          <span className="badge badge-red">Out of Stock</span>
                        ) : p.quantity <= 10 ? (
                          <span className="badge badge-yellow">Low Stock</span>
                        ) : (
                          <span className="badge badge-green">In Stock</span>
                        )}
                      </td>
                      {isAdmin && (
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <Link to={`/products/${p.id}/edit`} className="btn btn-secondary btn-sm">
                              Edit
                            </Link>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => setDeleteId(p.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pages > 1 && (
              <div className="pagination">
                <span>
                  Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total}
                </span>
                <div className="pagination-btns">
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page === 1}
                    onClick={() => setPage(page - 1)}
                  >
                    Prev
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page === pages}
                    onClick={() => setPage(page + 1)}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: '380px' }}>
            <div className="modal-header">
              <h3>Delete Product</h3>
              <button className="modal-close" onClick={() => setDeleteId(null)}>×</button>
            </div>
            <p className="confirm-text">
              Are you sure you want to delete this product? This action cannot be undone and all
              associated transactions will also be removed.
            </p>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
