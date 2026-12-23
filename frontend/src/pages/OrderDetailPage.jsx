import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchWithCsrf } from '../api/client';

export default function OrderDetailPage() {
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
          <span className="visually-hidden">Loading order details...</span>
        </div>
      </div>
    );
  }

  if (errorMsg || !order) {
    return (
      <div className="container py-5 text-center">
        <div className="card shadow-sm border-0 p-5 bg-white rounded-3 mx-auto" style={{ maxWidth: '500px' }}>
          <i className="bi bi-exclamation-triangle text-danger mb-3" style={{ fontSize: '3rem' }}></i>
          <h4 className="fw-bold">Order Not Found</h4>
          <p className="text-muted">{errorMsg || 'The requested order could not be loaded.'}</p>
          <Link to="/orders" className="btn btn-foodie mt-2">
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center mb-4">
        <Link to="/orders" className="btn btn-outline-secondary btn-sm me-3">
          <i className="bi bi-arrow-left me-1"></i> All Orders
        </Link>
        <h3 className="fw-bold mb-0">Order #{order.id}</h3>
      </div>

      <div className="card shadow-sm border-0 p-4 bg-white rounded-3">
        <div className="row g-3 mb-4">
          <div className="col-6 col-md-3">
            <span className="text-muted small d-block">Order Status</span>
            <span className="badge bg-primary fs-6">{order.status}</span>
          </div>
          <div className="col-6 col-md-3">
            <span className="text-muted small d-block">Payment Status</span>
            <span
              className={`badge fs-6 ${
                order.payment_status === 'PAID' ? 'bg-success' : 'bg-warning text-dark'
              }`}
            >
              {order.payment_status}
            </span>
          </div>
          <div className="col-6 col-md-3">
            <span className="text-muted small d-block">Payment Method</span>
            <span className="fw-bold">{order.payment_method}</span>
          </div>
          <div className="col-6 col-md-3">
            <span className="text-muted small d-block">Date & Time</span>
            <span className="fw-semibold">
              {new Date(order.created_at).toLocaleString()}
            </span>
          </div>
        </div>

        <div className="row mb-4">
          <div className="col-md-6 mb-2 mb-md-0">
            <span className="text-muted small d-block">Delivery Address</span>
            <p className="fw-semibold mb-0">{order.address}</p>
          </div>
          <div className="col-md-6">
            <span className="text-muted small d-block">Contact Phone</span>
            <p className="fw-semibold mb-0">{order.phone}</p>
          </div>
        </div>

        <h5 className="fw-bold mb-3 border-bottom pb-2">Purchased Items</h5>
        <div className="table-responsive mb-3">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th>Dish</th>
                <th>Frozen Unit Price</th>
                <th>Quantity</th>
                <th className="text-end">Line Total</th>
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

        <div className="d-flex justify-content-between fs-5 fw-bold border-top pt-3">
          <span>Grand Total:</span>
          <span className="text-danger">₹{order.total}</span>
        </div>
      </div>
    </div>
  );
}