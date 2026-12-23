import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchWithCsrf } from '../api/client';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await fetchWithCsrf(`/api/orders/${id}/`);
        setOrder(data);
      } catch (err) {
        setErrorMsg(err.message || 'Unable to retrieve order details.');
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading confirmation...</span>
        </div>
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="container py-5 text-center">
        <div className="card shadow-sm border-0 p-5 bg-white rounded-3 mx-auto" style={{ maxWidth: '500px' }}>
          <i className="bi bi-exclamation-octagon text-danger mb-3" style={{ fontSize: '3rem' }}></i>
          <h4 className="fw-bold">Order Not Found</h4>
          <p className="text-muted">{errorMsg || 'Could not find the requested order.'}</p>
          <Link to="/" className="btn btn-foodie mt-2">
            Return to Menu
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-lg-8">
          <div className="card shadow-sm border-0 p-4 text-center bg-white rounded-3 mb-4">
            <i className="bi bi-check-circle-fill text-success mb-2" style={{ fontSize: '3.8rem' }}></i>
            <h2 className="fw-bold">Order Placed Successfully!</h2>
            <p className="text-secondary mb-3">
              Thank you for ordering with FoodieHub. We have received your order and the kitchen is getting ready.
            </p>
            <div className="badge bg-light text-dark border align-self-center py-2 px-3 fs-6">
              Order ID: #{order.id}
            </div>
          </div>

          <div className="card shadow-sm border-0 p-4 bg-white rounded-3">
            <h5 className="fw-bold mb-3 border-bottom pb-2">Order Information</h5>

            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Order Status</span>
                <span className="badge bg-primary fs-6">{order.status}</span>
              </div>
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Payment Method & Status</span>
                <span className="fw-semibold me-2">{order.payment_method}</span>
                <span
                  className={`badge fs-6 ${
                    order.payment_status === 'PAID' ? 'bg-success' : 'bg-warning text-dark'
                  }`}
                >
                  {order.payment_status}
                </span>
              </div>
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Delivery Address</span>
                <p className="mb-0 fw-semibold text-dark">{order.address}</p>
              </div>
              <div className="col-12 col-sm-6">
                <span className="text-muted small d-block">Contact Phone</span>
                <p className="mb-0 fw-semibold text-dark">{order.phone}</p>
              </div>
            </div>

            <h6 className="fw-bold mb-2">Itemized Summary</h6>
            <div className="table-responsive mb-3">
              <table className="table align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Dish</th>
                    <th>Price</th>
                    <th>Qty</th>
                    <th className="text-end">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item) => (
                    <tr key={item.id}>
                      <td className="fw-semibold">{item.dish_name}</td>
                      <td>₹{item.unit_price}</td>
                      <td>{item.quantity}</td>
                      <td className="text-end fw-bold">
                        ₹{(parseFloat(item.unit_price) * item.quantity).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="d-flex justify-content-between border-top pt-3 fs-5 fw-bold">
              <span>Grand Total:</span>
              <span className="text-danger">₹{order.total}</span>
            </div>

            <div className="d-flex gap-3 mt-4">
              <Link to="/orders" className="btn btn-outline-secondary w-50 py-2">
                <i className="bi bi-clock-history me-1"></i> Order History
              </Link>
              <Link to="/" className="btn btn-foodie w-50 py-2">
                <i className="bi bi-book me-1"></i> Back to Menu
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}