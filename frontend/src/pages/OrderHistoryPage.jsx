import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchWithCsrf } from '../api/client';

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const data = await fetchWithCsrf('/api/orders/');
        setOrders(data);
      } catch (err) {
        console.error('Failed to load order history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading past orders...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <h2 className="fw-bold mb-0">My Order History</h2>
        <span className="badge bg-secondary fs-6">{orders.length} Past Orders</span>
      </div>

      {orders.length === 0 ? (
        <div className="card shadow-sm border-0 p-5 text-center bg-white rounded-3 mx-auto" style={{ maxWidth: '600px' }}>
          <i className="bi bi-bag-x text-muted mb-3" style={{ fontSize: '3.8rem' }}></i>
          <h4 className="fw-bold">No Orders Placed Yet</h4>
          <p className="text-muted">
            You have not placed any orders yet. Discover our delicious Biryanis and dishes today!
          </p>
          <div>
            <Link to="/" className="btn btn-foodie px-4 mt-2">
              Browse Menu
            </Link>
          </div>
        </div>
      ) : (
        <div className="row g-3">
          {orders.map((order) => (
            <div key={order.id} className="col-12">
              <div className="card shadow-sm border-0 p-3 bg-white rounded-3">
                <div className="d-flex flex-wrap justify-content-between align-items-center mb-2">
                  <div>
                    <h5 className="fw-bold mb-1">Order #{order.id}</h5>
                    <small className="text-muted">
                      Placed on {new Date(order.created_at).toLocaleDateString()} at{' '}
                      {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </small>
                  </div>

                  <div className="text-md-end mt-2 mt-md-0">
                    <span className="badge bg-primary me-2 fs-6">{order.status}</span>
                    <span
                      className={`badge fs-6 ${
                        order.payment_status === 'PAID' ? 'bg-success' : 'bg-warning text-dark'
                      }`}
                    >
                      {order.payment_status}
                    </span>
                    <h5 className="fw-bold text-danger mt-1 mb-0">₹{order.total}</h5>
                  </div>
                </div>

                <hr className="my-2" />

                <div className="d-flex flex-wrap justify-content-between align-items-center">
                  <div className="text-secondary small mb-2 mb-md-0">
                    <span>{order.items.length} item(s)</span>
                    <span className="mx-2">&bull;</span>
                    <span>Method: {order.payment_method}</span>
                    <span className="mx-2">&bull;</span>
                    <span className="text-truncate d-inline-block" style={{ maxWidth: '300px' }}>
                      {order.address}
                    </span>
                  </div>

                  <Link to={`/orders/${order.id}`} className="btn btn-outline-dark btn-sm">
                    View Order Details <i className="bi bi-chevron-right ms-1"></i>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}