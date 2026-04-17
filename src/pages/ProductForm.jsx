import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { productsAPI, categoriesAPI, getImageUrl } from '../api';

const EMPTY = { name: '', sku: '', description: '', categoryId: '', quantity: '0', unitPrice: '' };

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY);
  const [categories, setCategories] = useState([]);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);

  useEffect(() => {
    categoriesAPI.getAll().then((res) => setCategories(res.data.data));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    productsAPI
      .getById(id)
      .then((res) => {
        const p = res.data.data;
        setForm({
          name: p.name,
          sku: p.sku,
          description: p.description || '',
          categoryId: String(p.categoryId),
          quantity: String(p.quantity),
          unitPrice: String(p.unitPrice),
        });
        if (p.imagePath) setImagePreview(getImageUrl(p.imagePath));
      })
      .catch(() => navigate('/products'))
      .finally(() => setFetching(false));
  }, [id, isEdit, navigate]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.sku.trim()) errs.sku = 'SKU is required';
    if (!form.categoryId) errs.categoryId = 'Category is required';
    if (!form.unitPrice || isNaN(form.unitPrice) || Number(form.unitPrice) < 0)
      errs.unitPrice = 'Valid unit price is required';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setServerError('');
    setLoading(true);

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
    if (imageFile) fd.append('image', imageFile);

    try {
      if (isEdit) {
        await productsAPI.update(id, fd);
      } else {
        await productsAPI.create(fd);
      }
      navigate('/products');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save product';
      setServerError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="loading"><div className="spinner" />Loading...</div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>{isEdit ? 'Edit Product' : 'Add Product'}</h1>
          <p>{isEdit ? 'Update product details' : 'Add a new product to inventory'}</p>
        </div>
        <Link to="/products" className="btn btn-secondary">← Back</Link>
      </div>

      <div className="card" style={{ maxWidth: '680px' }}>
        {serverError && <div className="alert alert-error">{serverError}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Product Name *</label>
              <input
                className={`form-control ${errors.name ? 'error' : ''}`}
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Laptop Pro"
              />
              {errors.name && <p className="form-error">{errors.name}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">SKU *</label>
              <input
                className={`form-control ${errors.sku ? 'error' : ''}`}
                name="sku"
                value={form.sku}
                onChange={handleChange}
                placeholder="e.g. ELEC-001"
              />
              {errors.sku && <p className="form-error">{errors.sku}</p>}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-control"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={3}
              placeholder="Optional product description"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category *</label>
              <select
                className={`form-control ${errors.categoryId ? 'error' : ''}`}
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {errors.categoryId && <p className="form-error">{errors.categoryId}</p>}
            </div>
            <div className="form-group">
              <label className="form-label">Unit Price ($) *</label>
              <input
                className={`form-control ${errors.unitPrice ? 'error' : ''}`}
                name="unitPrice"
                type="number"
                step="0.01"
                min="0"
                value={form.unitPrice}
                onChange={handleChange}
                placeholder="0.00"
              />
              {errors.unitPrice && <p className="form-error">{errors.unitPrice}</p>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Initial Quantity</label>
              <input
                className="form-control"
                name="quantity"
                type="number"
                min="0"
                value={form.quantity}
                onChange={handleChange}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Product Image</label>
              <input
                className="form-control"
                type="file"
                accept="image/*"
                onChange={handleImage}
              />
            </div>
          </div>

          {imagePreview && (
            <div style={{ marginBottom: '16px' }}>
              <label className="form-label">Image Preview</label>
              <img
                src={imagePreview}
                alt="preview"
                style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #e2e8f0' }}
              />
            </div>
          )}

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Link to="/products" className="btn btn-secondary">Cancel</Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
