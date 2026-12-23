import React, { useEffect, useState } from 'react';
import { fetchWithCsrf } from '../../api/client';

export default function AdminReportsPage() {
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const data = await fetchWithCsrf('/api/admin/reports/');
        setReports(data);
      } catch (err) {
        setErrorMsg(err.message || 'Unable to retrieve sales reports.');
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-danger" role="status">
          <span className="visually-hidden">Calculating revenue statistics...</span>
        </div>
      </div>
    );
  }

  if (errorMsg || !reports) {
    return (
      <div className="container py-5 text-center">
        <div className="alert alert-danger" role="alert">
          {errorMsg || 'Failed to render sales analytics.'}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h2 className="fw-bold mb-4">Financial & Operational Analytics</h2>

      {/* KPI Metric Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3 text-center">
            <span className="text-muted small text-uppercase fw-semibold">Cleared Revenue</span>
            <h2 className="fw-bold text-success my-2">₹{reports.summary.total_revenue}</h2>
            <small className="text-muted">Settled via Paid Status</small>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3 text-center">
            <span className="text-muted small text-uppercase fw-semibold">Lifetime Volume</span>
            <h2 className="fw-bold text-dark my-2">{reports.summary.total_orders}</h2>
            <small className="text-muted">Orders received to date</small>
          </div>
        </div>

        <div className="col-12 col-md-4">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3 text-center">
            <span className="text-muted small text-uppercase fw-semibold">Completed Orders</span>
            <h2 className="fw-bold text-primary my-2">{reports.summary.completed_orders}</h2>
            <small className="text-muted">Successfully Delivered</small>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Daily Revenue (Past 7 Days) */}
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3 h-100">
            <h5 className="fw-bold mb-3 border-bottom pb-2">Daily Revenue (Past 7 Days)</h5>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Date</th>
                    <th>Orders</th>
                    <th className="text-end">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.daily_revenue.map((d) => (
                    <tr key={d.date}>
                      <td className="fw-semibold">{d.date}</td>
                      <td>{d.order_count}</td>
                      <td className="text-end fw-bold text-success">₹{d.revenue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Top-Selling Dishes */}
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3 h-100">
            <h5 className="fw-bold mb-3 border-bottom pb-2">Top-Selling Dishes</h5>
            {reports.top_dishes.length === 0 ? (
              <p className="text-muted">No dishes sold yet.</p>
            ) : (
              <ul className="list-group list-group-flush">
                {reports.top_dishes.map((item, idx) => (
                  <li
                    key={idx}
                    className="list-group-item d-flex justify-content-between align-items-center px-0 py-2"
                  >
                    <div>
                      <span className="badge bg-secondary me-2">#{idx + 1}</span>
                      <strong className="text-dark">{item.dish_name}</strong>
                    </div>
                    <div>
                      <span className="badge bg-danger rounded-pill me-2">
                        {item.quantity_sold} sold
                      </span>
                      <span className="fw-bold text-success">₹{item.total_revenue}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}