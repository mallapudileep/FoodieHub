import React, { useContext, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { AuthContext } from '../context/AuthContext';

export default function CartPage() {
  const { cart, loading, updateQuantity, removeFromCart, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    // Admins do not place orders; redirect them to Admin Orders
    if (user?.is_staff) {
      navigate('/admin/orders', { replace: true });
    }
  }, [user, navigate]);

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <div className="card shadow-sm border-0 p-5 bg-white rounded-3 mx-auto" style={{ maxWidth: '600px' }}>
          <i className="bi bi-cart-x text-muted mb-3" style={{ fontSize: '4rem' }}></i>
          <h3 className="fw-bold">Your cart is empty</h3>
          <p className="text-secondary">
            You haven't added any dishes yet. Discover our delicious varieties and order now!
          </p>
          <div>
            <Link to="/" className="btn btn-foodie px-4 py-2 mt-2">
              <i className="bi bi-arrow-left me-2"></i> Browse Menu
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="fw-bold mb-0">Your Shopping Cart</h2>
        <span className="badge bg-secondary fs-6">{cart.item_count} Items</span>
      </div>

      <div className="row g-4">
        {/* Cart Items Table */}
        <div className="col-12 col-lg-8">
          <div className="card shadow-sm border-0 bg-white rounded-3 overflow-hidden">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th scope="col" style={{ minWidth: '220px' }}>Dish</th>
                    <th scope="col">Price</th>
                    <th scope="col" style={{ width: '140px' }}>Quantity</th>
                    <th scope="col">Total</th>
                    <th scope="col" className="text-end">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.items.map((item) => (
                    <tr key={item.dish_id}>
                      <td>
                        <div className="d-flex align-items-center">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="rounded me-3 object-fit-cover"
                              width="56"
                              height="56"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&auto=format&fit=crop&q=80';
                              }}
                            />
                          ) : (
                            <div
                              className="bg-light rounded text-muted me-3 d-flex align-items-center justify-content-center"
                              style={{ width: 56, height: 56 }}
                            >
                              <i className="bi bi-cup-hot fs-4"></i>
                            </div>
                          )}
                          <div>
                            <span className="fw-bold d-block text-dark">{item.name}</span>
                            <small className="text-muted text-uppercase" style={{ fontSize: '0.75rem' }}>
                              {item.category_name}
                            </small>
                            {!item.is_available && (
                              <span className="badge bg-danger ms-1 d-block mt-1">Currently Unavailable</span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="fw-semibold text-secondary">
                        ₹{item.price}
                      </td>

                      <td>
                        <div className="input-group input-group-sm" style={{ width: '120px' }}>
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            disabled={loading}
                            onClick={() => updateQuantity(item.dish_id, item.quantity - 1)}
                            aria-label="Decrease quantity"
                          >
                            -
                          </button>
                          <input
                            type="text"
                            className="form-control text-center bg-white"
                            value={item.quantity}
                            readOnly
                            aria-label="Current quantity"
                          />
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            disabled={loading || !item.is_available}
                            onClick={() => updateQuantity(item.dish_id, item.quantity + 1)}
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      </td>

                      <td className="fw-bold text-dark">
                        ₹{item.line_total}
                      </td>

                      <td className="text-end">
                        <button
                          className="btn btn-outline-danger btn-sm"
                          disabled={loading}
                          onClick={() => removeFromCart(item.dish_id)}
                          aria-label={`Remove ${item.name} from cart`}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card-footer bg-white d-flex justify-content-between align-items-center py-3 border-top">
              <button
                onClick={clearCart}
                className="btn btn-outline-danger btn-sm"
                disabled={loading}
              >
                <i className="bi bi-trash3 me-1"></i> Empty Cart
              </button>
              <Link to="/" className="btn btn-outline-secondary btn-sm">
                <i className="bi bi-plus-circle me-1"></i> Add More Items
              </Link>
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="col-12 col-lg-4">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3">
            <h5 className="fw-bold mb-3 border-bottom pb-2">Order Summary</h5>

            <div className="d-flex justify-content-between mb-2">
              <span className="text-secondary">Subtotal ({cart.item_count} items):</span>
              <span className="fw-semibold">₹{cart.subtotal}</span>
            </div>

            <div className="d-flex justify-content-between mb-2">
              <span className="text-secondary">Estimated Delivery:</span>
              <span className="text-success fw-semibold">FREE</span>
            </div>

            <hr className="my-3" />

            <div className="d-flex justify-content-between mb-4">
              <span className="fs-5 fw-bold">Total:</span>
              <span className="fs-5 fw-bold text-danger">₹{cart.subtotal}</span>
            </div>

            <Link
              to="/checkout"
              className="btn btn-foodie w-100 py-3 fw-bold d-flex align-items-center justify-content-center shadow-sm"
            >
              <span>Proceed to Checkout</span>
              <i className="bi bi-arrow-right ms-2"></i>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}