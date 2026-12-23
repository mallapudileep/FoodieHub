import React, { useState, useEffect } from 'react';
import { fetchWithCsrf } from '../../api/client';

export default function AdminDishesPage() {
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [dishesData, categoriesData] = await Promise.all([
        fetchWithCsrf('/api/dishes/admin/'),
        fetchWithCsrf('/api/dishes/categories/')
      ]);
      setDishes(dishesData);
      setCategories(categoriesData);
      if (categoriesData.length > 0 && !category) {
        setCategory(categoriesData[0].id);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to load menu data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetForm = () => {
    setName('');
    setDescription('');
    setPrice('');
    setImageFile(null);
    setImageUrl('');
    setIsAvailable(true);
    setEditingId(null);
    setErrorMsg('');
  };

  const handleEditClick = (dish) => {
    setEditingId(dish.id);
    setName(dish.name);
    setCategory(dish.category);
    setDescription(dish.description || '');
    setPrice(dish.price);
    setImageUrl(dish.image_url || '');
    setIsAvailable(dish.is_available);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.stopPropagation();
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('category', category);
    formData.append('description', description.trim());
    formData.append('price', price);
    formData.append('is_available', isAvailable);
    if (imageUrl) {
      formData.append('image_url', imageUrl.trim());
    }
    if (imageFile) {
      formData.append('image', imageFile);
    }

    try {
      if (editingId) {
        await fetchWithCsrf(`/api/dishes/admin/${editingId}/`, {
          method: 'PATCH',
          body: formData
        });
      } else {
        await fetchWithCsrf('/api/dishes/admin/', {
          method: 'POST',
          body: formData
        });
      }
      resetForm();
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save dish record.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, dishName) => {
    if (window.confirm(`Are you sure you want to permanently delete "${dishName}"?`)) {
      try {
        await fetchWithCsrf(`/api/dishes/admin/${id}/`, { method: 'DELETE' });
        await loadData();
      } catch (err) {
        alert(err.message || 'Delete operation failed.');
      }
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading menu administration...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="fw-bold mb-0">Dish Catalog Management</h2>
        <span className="badge bg-dark fs-6">{dishes.length} Registered Dishes</span>
      </div>

      <div className="row g-4">
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3">
            <h5 className="fw-bold mb-3 border-bottom pb-2">
              {editingId ? `Edit Dish #${editingId}` : 'Add New Dish'}
            </h5>

            {errorMsg && (
              <div className="alert alert-danger py-2 small" role="alert">
                <i className="bi bi-exclamation-circle-fill me-1"></i> {errorMsg}
              </div>
            )}

            <form onSubmit={handleFormSubmit} noValidate className="needs-validation">
              <div className="mb-3">
                <label className="form-label small fw-semibold">Dish Name *</label>
                <input
                  type="text"
                  className="form-control"
                  required
                  placeholder="e.g. Hyderabadi Dum Biryani"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Category *</label>
                <select
                  className="form-select"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Price (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="form-control"
                  required
                  placeholder="280.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Description</label>
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Ingredients, preparation, spices..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                ></textarea>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Image URL (Direct Web Link)</label>
                <input
                  type="url"
                  className="form-control"
                  placeholder="https://images.unsplash.com/..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Or Upload Local Image File</label>
                <input
                  type="file"
                  className="form-control"
                  accept="image/png, image/jpeg, image/webp"
                  onChange={(e) => setImageFile(e.target.files[0] || null)}
                />
                <div className="form-text">Max size: 5MB (JPG, PNG, WEBP)</div>
              </div>

              <div className="form-check mb-4">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id="availCheck"
                  checked={isAvailable}
                  onChange={(e) => setIsAvailable(e.target.checked)}
                />
                <label className="form-check-label small fw-semibold" htmlFor="availCheck">
                  Active and visible on customer menu
                </label>
              </div>

              <div className="d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-foodie flex-grow-1 py-2 fw-semibold"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : editingId ? 'Update Dish' : 'Create Dish'}
                </button>
                {editingId && (
                  <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

        <div className="col-12 col-lg-8">
          <div className="card shadow-sm border-0 bg-white rounded-3 overflow-hidden">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Item</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Availability</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {dishes.map((dish) => (
                    <tr key={dish.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          {dish.image ? (
                            <img
                              src={dish.image}
                              alt=""
                              className="rounded me-3 object-fit-cover"
                              width="45"
                              height="45"
                            />
                          ) : (
                            <div
                              className="bg-light rounded text-muted me-3 d-flex align-items-center justify-content-center"
                              style={{ width: 45, height: 45 }}
                            >
                              <i className="bi bi-image"></i>
                            </div>
                          )}
                          <div>
                            <span className="fw-bold d-block text-dark">{dish.name}</span>
                            <small className="text-muted text-truncate d-inline-block" style={{ maxWidth: '200px' }}>
                              {dish.description || 'No description entered.'}
                            </small>
                          </div>
                        </div>
                      </td>
                      <td>{dish.category_name}</td>
                      <td className="fw-bold text-dark">₹{dish.price}</td>
                      <td>
                        {dish.is_available ? (
                          <span className="badge bg-success">Active</span>
                        ) : (
                          <span className="badge bg-secondary">Disabled</span>
                        )}
                      </td>
                      <td className="text-end">
                        <button
                          className="btn btn-outline-primary btn-sm me-2"
                          onClick={() => handleEditClick(dish)}
                          title="Edit Dish"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          onClick={() => handleDelete(dish.id, dish.name)}
                          title="Delete Dish"
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}