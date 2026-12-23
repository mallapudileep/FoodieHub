import React, { useState, useEffect, useContext } from 'react';
import { fetchWithCsrf } from '../api/client';
import { CartContext } from '../context/CartContext';

export default function MenuPage() {
  const [dishes, setDishes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [priceError, setPriceError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [alertMsg, setAlertMsg] = useState('');

  const cartContext = useContext(CartContext);

  const fetchCategories = async () => {
    try {
      const data = await fetchWithCsrf('/api/dishes/categories/');
      setCategories(data);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  };

  const fetchDishes = async () => {
    setLoading(true);
    setPriceError('');
    try {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        ...(selectedCategory && { category: selectedCategory }),
        ...(searchQuery.trim() && { search: searchQuery.trim() }),
        ...(minPrice && { min_price: minPrice }),
        ...(maxPrice && { max_price: maxPrice })
      });
      const data = await fetchWithCsrf(`/api/dishes/?${params.toString()}`);
      setDishes(data.results || []);
      setTotalCount(data.count || 0);
      setTotalPages(Math.ceil((data.count || 0) / 8) || 1);
    } catch (err) {
      console.error('Failed to load dishes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchDishes();
  }, [selectedCategory, currentPage]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    if (minPrice && maxPrice && parseFloat(minPrice) > parseFloat(maxPrice)) {
      setPriceError('Minimum price cannot exceed maximum price.');
      return;
    }
    setPriceError('');
    setCurrentPage(1);
    fetchDishes();
  };

  const handleResetFilters = () => {
    setSelectedCategory('');
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setPriceError('');
    setCurrentPage(1);
  };

  const handleAddToCart = async (dish) => {
    if (cartContext?.addToCart) {
      await cartContext.addToCart(dish.id, 1);
      setAlertMsg(`Added "${dish.name}" to your cart!`);
      setTimeout(() => setAlertMsg(''), 2500);
    }
  };

  return (
    <div className="container py-4">
      {/* Hero Banner matching the Menu Card */}
      <div className="p-4 p-md-5 mb-4 rounded-4 text-bg-dark shadow text-center">
        <h1 className="display-5 fw-bold">Good Food &bull; Great Mood &bull; Memorable Moments</h1>
        <p className="lead my-2 text-light">
          Authentic snacks, main course curries, tandoori breads, sweets, and chilled drinks.
        </p>
      </div>

      {alertMsg && (
        <div className="alert alert-success alert-dismissible fade show shadow-sm" role="alert">
          <i className="bi bi-check-circle-fill me-2"></i> {alertMsg}
        </div>
      )}

      {priceError && (
        <div className="alert alert-danger alert-dismissible fade show shadow-sm" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i> {priceError}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="card shadow-sm border-0 mb-4 p-3 bg-white">
        <form onSubmit={handleFilterSubmit} className="row g-2 align-items-center">
          <div className="col-12 col-md-4">
            <div className="input-group">
              <span className="input-group-text bg-light border-end-0">
                <i className="bi bi-search text-muted"></i>
              </span>
              <input
                type="text"
                className="form-control border-start-0"
                placeholder="Search Tikka, Kebab, Butter Chicken..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="col-6 col-md-3">
            <select
              className="form-select"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="col-3 col-md-2">
            <input
              type="number"
              step="1"
              min="0"
              className="form-control"
              placeholder="Min Price (₹)"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
            />
          </div>

          <div className="col-3 col-md-2">
            <input
              type="number"
              step="1"
              min="0"
              className="form-control"
              placeholder="Max Price (₹)"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
          </div>

          <div className="col-12 col-md-1 d-flex gap-1">
            <button type="submit" className="btn btn-foodie flex-grow-1" title="Apply Filters">
              Filter
            </button>
            {(searchQuery || selectedCategory || minPrice || maxPrice) && (
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={handleResetFilters}
                title="Reset Filters"
              >
                <i className="bi bi-arrow-counterclockwise"></i>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Menu Catalog Grid */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-danger" role="status">
            <span className="visually-hidden">Loading dishes...</span>
          </div>
          <p className="mt-2 text-muted">Loading fresh items...</p>
        </div>
      ) : dishes.length === 0 ? (
        <div className="text-center py-5 bg-white rounded-3 shadow-sm border">
          <i className="bi bi-search fs-1 text-muted"></i>
          <h4 className="mt-3 fw-bold">No dishes found</h4>
          <p className="text-muted">No items matched your current filter or search criteria.</p>
          <button className="btn btn-outline-danger mt-2" onClick={handleResetFilters}>
            Clear All Filters
          </button>
        </div>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <small className="text-muted">Showing {dishes.length} of {totalCount} items</small>
            <small className="text-muted">Page {currentPage} of {totalPages}</small>
          </div>

          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 row-cols-lg-4 g-4">
            {dishes.map((dish) => (
              <div key={dish.id} className="col">
                <div className="card h-100 dish-card bg-white border-0 shadow-sm">
                  {dish.image ? (
                    <img
                      src={dish.image}
                      alt={dish.name}
                      className="card-img-top object-fit-cover"
                      style={{ height: '190px' }}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80';
                      }}
                    />
                  ) : (
                    <div className="dish-image-placeholder">
                      <i className="bi bi-cup-hot text-secondary"></i>
                    </div>
                  )}

                  <div className="card-body d-flex flex-column">
                    <div className="d-flex justify-content-between align-items-start mb-1">
                      <h5 className="card-title fw-bold mb-0 text-truncate" title={dish.name}>
                        {dish.name}
                      </h5>
                      <span className="badge bg-light text-danger border border-danger-subtle ms-1 fw-bold fs-6">
                        ₹{dish.price}
                      </span>
                    </div>

                    <small className="text-muted text-uppercase fw-semibold mb-2" style={{ fontSize: '0.72rem' }}>
                      {dish.category_name}
                    </small>

                    <p className="card-text text-secondary small flex-grow-1">
                      {dish.description}
                    </p>

                    <button
                      onClick={() => handleAddToCart(dish)}
                      className="btn btn-foodie w-100 mt-2 d-flex align-items-center justify-content-center"
                    >
                      <i className="bi bi-plus-lg me-1"></i> Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <nav className="d-flex justify-content-center mt-5" aria-label="Menu pagination">
          <ul className="pagination shadow-sm">
            <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                aria-label="Previous page"
              >
                &laquo; Prev
              </button>
            </li>

            {[...Array(totalPages)].map((_, index) => {
              const pageNumber = index + 1;
              return (
                <li
                  key={pageNumber}
                  className={`page-item ${currentPage === pageNumber ? 'active' : ''}`}
                >
                  <button
                    className="page-link"
                    onClick={() => setCurrentPage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                </li>
              );
            })}

            <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                aria-label="Next page"
              >
                Next &raquo;
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}