import React, { useState, useEffect } from 'react';
import { fetchWithCsrf } from '../../api/client';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [alertError, setAlertError] = useState('');

  const loadOrders = async () => {
    try {
      const data = await fetchWithCsrf('/api/orders/admin/');
      setOrders(data);
    } catch (err) {
      setAlertError(err.message || 'Failed to retrieve admin orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleTransition = async (orderId, targetStatus) => {
    setUpdatingId(orderId);
    setAlertError('');

    try {
      await fetchWithCsrf(`/api/orders/admin/${orderId}/status/`, {
        method: 'PATCH',
        body: JSON.stringify({ status: targetStatus })
      });
      await loadOrders();
    } catch (err) {
      setAlertError(err.message || 'Transition rejected by state machine.');
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Loading orders...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-4">
        <div>
          <h2 className="fw-bold mb-0">Order Workflow Administration</h2>
          <small className="text-muted">Strict Finite State Transitions: Placed &rarr; Preparing &rarr; Out for Delivery &rarr; Delivered</small>
        </div>
        <button className="btn btn-outline-secondary btn-sm" onClick={loadOrders}>
          <i className="bi bi-arrow-clockwise me-1"></i> Refresh
        </button>
      </div>

      {alertError && (
        <div className="alert alert-danger alert-dismissible fade show" role="alert">
          <i className="bi bi-exclamation-triangle-fill me-2"></i> {alertError}
          <button type="button" className="btn-close" onClick={() => setAlertError('')}></button>
        </div>
      )}

      <div className="card shadow-sm border-0 bg-white rounded-3 overflow-hidden">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th>Order #</th>
                <th>Customer</th>
                <th>Delivery Address</th>
                <th>Total</th>
                <th>Payment</th>
                <th>Status</th>
                <th className="text-end" style={{ minWidth: '220px' }}>Workflow Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td><strong>#{order.id}</strong></td>
                  <td>
                    <span className="fw-semibold d-block">{order.username}</span>
                    <small className="text-muted">{order.phone}</small>
                  </td>
                  <td className="small text-truncate" style={{ maxWidth: '240px' }} title={order.address}>
                    {order.address}
                  </td>
                  <td className="fw-bold text-dark">₹{order.total}</td>
                  <td>
                    <span
                      className={`badge ${
                        order.payment_status === 'PAID' ? 'bg-success' : 'bg-warning text-dark'
                      }`}
                    >
                      {order.payment_status}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`badge fs-6 ${
                        order.status === 'Delivered'
                          ? 'bg-success'
                          : order.status === 'Cancelled'
                          ? 'bg-danger'
                          : 'bg-primary'
                      }`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="text-end">
                    {order.status === 'Placed' && (
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-primary"
                          disabled={updatingId === order.id}
                          onClick={() => handleTransition(order.id, 'Preparing')}
                        >
                          Prepare
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          disabled={updatingId === order.id}
                          onClick={() => handleTransition(order.id, 'Cancelled')}
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {order.status === 'Preparing' && (
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-warning text-dark"
                          disabled={updatingId === order.id}
                          onClick={() => handleTransition(order.id, 'Out for Delivery')}
                        >
                          Dispatch
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          disabled={updatingId === order.id}
                          onClick={() => handleTransition(order.id, 'Cancelled')}
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {order.status === 'Out for Delivery' && (
                      <div className="btn-group btn-group-sm">
                        <button
                          type="button"
                          className="btn btn-success"
                          disabled={updatingId === order.id}
                          onClick={() => handleTransition(order.id, 'Delivered')}
                        >
                          Mark Delivered
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-danger"
                          disabled={updatingId === order.id}
                          onClick={() => handleTransition(order.id, 'Cancelled')}
                        >
                          Cancel
                        </button>
                      </div>
                    )}

                    {['Delivered', 'Cancelled'].includes(order.status) && (
                      <span className="badge bg-light text-muted border">Finalized</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}