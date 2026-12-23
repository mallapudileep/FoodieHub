import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { fetchWithCsrf } from '../api/client';

export default function CheckoutPage() {
  const { cart, fetchCart } = useContext(CartContext);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('ONLINE');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.stopPropagation();
      return;
    }

    if (address.trim().length < 10) {
      setErrorMsg('Delivery address must be at least 10 characters long.');
      return;
    }

    if (phone.trim().length < 7) {
      setErrorMsg('Please provide a valid contact phone number with at least 7 digits.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      const order = await fetchWithCsrf('/api/orders/', {
        method: 'POST',
        body: JSON.stringify({
          address: address.trim(),
          phone: phone.trim(),
          payment_method: paymentMethod
        })
      });

      await fetchCart();

      if (paymentMethod === 'ONLINE') {
        navigate(
          `/payment-mock?ref=${encodeURIComponent(order.payment_reference)}&order_id=${order.id}&amount=${order.total}`
        );
      } else {
        navigate(`/order-confirmation/${order.id}`);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Unable to place order. Please review your cart and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart.items || cart.items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <div className="card shadow-sm border-0 p-5 bg-white rounded-3 mx-auto" style={{ maxWidth: '550px' }}>
          <i className="bi bi-cart-x text-muted mb-3" style={{ fontSize: '3.5rem' }}></i>
          <h4 className="fw-bold">Your Cart is Empty</h4>
          <p className="text-muted">You must select at least one dish before accessing checkout.</p>
          <Link to="/" className="btn btn-foodie px-4 mt-2">
            Back to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Checkout & Delivery Details</h2>

      {errorMsg && (
        <div className="alert alert-danger d-flex align-items-center" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2 fs-5"></i>
          <div>{errorMsg}</div>
        </div>
      )}

      <div className="row g-4">
        {/* Delivery Form */}
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3">
            <h5 className="fw-bold mb-3 border-bottom pb-2">Delivery Address</h5>

            <form onSubmit={handleCheckoutSubmit} noValidate className="needs-validation">
              <div className="mb-3">
                <label htmlFor="delivery-address" className="form-label fw-semibold">
                  Complete Address <span className="text-danger">*</span>
                </label>
                <textarea
                  id="delivery-address"
                  className="form-control"
                  rows="3"
                  required
                  minLength="10"
                  maxLength="500"
                  placeholder="Flat/House No., Building, Street, Landmark, Pin Code..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                ></textarea>
                <div className="form-text">
                  Provide complete instructions or nearest landmark for our delivery courier.
                </div>
              </div>

              <div className="mb-4">
                <label htmlFor="contact-phone" className="form-label fw-semibold">
                  Contact Phone Number <span className="text-danger">*</span>
                </label>
                <input
                  type="tel"
                  id="contact-phone"
                  className="form-control"
                  required
                  minLength="7"
                  maxLength="20"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <div className="form-text">We will contact you upon arriving at your location.</div>
              </div>

              <h5 className="fw-bold mb-3 border-bottom pb-2">Select Payment Method</h5>

              <div className="border rounded-3 p-3 mb-3 bg-light">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="paymentMethod"
                    id="methodOnline"
                    value="ONLINE"
                    checked={paymentMethod === 'ONLINE'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <label className="form-check-label fw-bold d-block" htmlFor="methodOnline">
                    Online Payment (UPI / NetBanking / Cards)
                    <span className="badge bg-success ms-2">Mock HMAC Gateway</span>
                  </label>
                  <small className="text-muted d-block mt-1">
                    Simulate instant online payment securely without needing real card or banking credentials.
                  </small>
                </div>
              </div>

              <div className="border rounded-3 p-3 mb-4 bg-light">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="paymentMethod"
                    id="methodCod"
                    value="COD"
                    checked={paymentMethod === 'COD'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <label className="form-check-label fw-bold d-block" htmlFor="methodCod">
                    Cash on Delivery (COD)
                  </label>
                  <small className="text-muted d-block mt-1">
                    Pay in cash directly to our delivery courier upon meal arrival.
                  </small>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-foodie w-100 py-3 fw-bold fs-5 shadow-sm"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Processing Order...
                  </>
                ) : (
                  `Place Order (₹${cart.subtotal})`
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Order Review Sidebar */}
        <div className="col-12 col-lg-5">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3">
            <h5 className="fw-bold mb-3 border-bottom pb-2">Order Items Review</h5>

            <ul className="list-group list-group-flush mb-3">
              {cart.items.map((item) => (
                <li key={item.dish_id} className="list-group-item d-flex justify-content-between px-0">
                  <div>
                    <h6 className="my-0 fw-semibold">{item.name}</h6>
                    <small className="text-muted">
                      Qty: {item.quantity} &times; ₹{item.price}
                    </small>
                  </div>
                  <span className="fw-bold text-dark">₹{item.line_total}</span>
                </li>
              ))}
            </ul>

            <div className="d-flex justify-content-between mb-2">
              <span className="text-secondary">Subtotal</span>
              <span className="fw-semibold">₹{cart.subtotal}</span>
            </div>

            <div className="d-flex justify-content-between mb-2">
              <span className="text-secondary">Delivery</span>
              <span className="text-success fw-semibold">FREE</span>
            </div>

            <hr className="my-3" />

            <div className="d-flex justify-content-between fs-5 fw-bold">
              <span>Total to Pay:</span>
              <span className="text-danger">₹{cart.subtotal}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}