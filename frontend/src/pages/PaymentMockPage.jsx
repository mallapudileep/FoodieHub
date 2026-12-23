import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { fetchWithCsrf } from '../api/client';

export default function PaymentMockPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const reference = searchParams.get('ref') || '';
  const orderId = searchParams.get('order_id') || '';
  const amount = searchParams.get('amount') || '0.00';

  const [processing, setProcessing] = useState(false);
  const [currentStep, setCurrentStep] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [outcomeStatus, setOutcomeStatus] = useState(null);

  const executeSimulation = async (action) => {
    setProcessing(true);
    setErrorMsg('');
    setCurrentStep('Communicating with mock gateway session...');

    try {
      const gatewayResponse = await fetchWithCsrf('/api/payments/mock-gateway/', {
        method: 'POST',
        body: JSON.stringify({
          reference: reference,
          action: action
        })
      });

      setCurrentStep('Cryptographically verifying HMAC-SHA256 signature on server...');

      const verificationResponse = await fetchWithCsrf('/api/payments/verify/', {
        method: 'POST',
        body: JSON.stringify({
          reference: gatewayResponse.reference,
          gateway_payment_id: gatewayResponse.gateway_payment_id,
          status: gatewayResponse.status,
          signature: gatewayResponse.signature
        })
      });

      setOutcomeStatus(gatewayResponse.status);

      if (gatewayResponse.status === 'SUCCESS') {
        navigate(`/order-confirmation/${orderId}`);
      } else {
        setErrorMsg(
          `Payment ended with status: ${gatewayResponse.status}. You may retry or inspect your order.`
        );
      }
    } catch (err) {
      setErrorMsg(err.message || 'Payment simulation failed.');
    } finally {
      setProcessing(false);
      setCurrentStep('');
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="card shadow-lg border-0 bg-white rounded-3 overflow-hidden">
            <div className="bg-warning text-dark py-2 px-3 text-center fw-bold small text-uppercase letter-spacing">
              <i className="bi bi-shield-exclamation me-1"></i> Simulated Sandbox Payment Gateway
            </div>

            <div className="card-body p-4 text-center">
              <div className="mb-3">
                <i className="bi bi-credit-card-2-front text-danger" style={{ fontSize: '3.2rem' }}></i>
              </div>

              <h3 className="fw-bold mb-1">Mock Payment Terminal</h3>
              <p className="text-secondary small mb-4">
                This simulated gateway tests cryptographic HMAC handshakes.
                <br />
                <strong>No real bank credentials or money are collected.</strong>
              </p>

              <div className="bg-light p-3 rounded-3 text-start mb-4 border">
                <div className="d-flex justify-content-between mb-2 pb-1 border-bottom">
                  <span className="text-muted small">Target Order:</span>
                  <span className="fw-bold">Order #{orderId}</span>
                </div>
                <div className="d-flex justify-content-between mb-2 pb-1 border-bottom">
                  <span className="text-muted small">Payment Reference:</span>
                  <code className="text-dark fw-bold">{reference}</code>
                </div>
                <div className="d-flex justify-content-between mb-2 pb-1 border-bottom">
                  <span className="text-muted small">Cryptographic Protocol:</span>
                  <span className="badge bg-secondary">HMAC-SHA256 Signed</span>
                </div>
                <div className="d-flex justify-content-between pt-1">
                  <span className="text-muted small">Authorized Total:</span>
                  <span className="fs-5 fw-bold text-danger">₹{amount}</span>
                </div>
              </div>

              {currentStep && (
                <div className="alert alert-info py-2 small d-flex align-items-center justify-content-center mb-3">
                  <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                  <span>{currentStep}</span>
                </div>
              )}

              {errorMsg && (
                <div className="alert alert-danger py-2 small text-start mb-3" role="alert">
                  <i className="bi bi-x-circle-fill me-2"></i>
                  {errorMsg}
                </div>
              )}

              {outcomeStatus && outcomeStatus !== 'SUCCESS' && (
                <div className="alert alert-warning py-2 small text-start mb-3">
                  <strong>Outcome:</strong> {outcomeStatus}. You can navigate to{' '}
                  <a href={`/orders/${orderId}`} className="alert-link">
                    Order Details
                  </a>{' '}
                  to check your status.
                </div>
              )}

              <div className="d-grid gap-2">
                <button
                  type="button"
                  className="btn btn-success py-2 fw-bold d-flex align-items-center justify-content-center shadow-sm"
                  disabled={processing}
                  onClick={() => executeSimulation('pay')}
                >
                  <i className="bi bi-check-circle-fill me-2"></i> Pay Successfully (₹{amount})
                </button>

                <button
                  type="button"
                  className="btn btn-outline-warning text-dark py-2 fw-semibold"
                  disabled={processing}
                  onClick={() => executeSimulation('fail')}
                >
                  <i className="bi bi-exclamation-triangle-fill me-2 text-warning"></i> Simulate Gateway Failure
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary py-2"
                  disabled={processing}
                  onClick={() => executeSimulation('cancel')}
                >
                  <i className="bi bi-x-lg me-1"></i> Cancel Payment
                </button>
              </div>
            </div>

            <div className="card-footer bg-light text-center py-2 border-top">
              <small className="text-muted" style={{ fontSize: '0.78rem' }}>
                Server verifies signature against <code>order.total</code> using internal secret key.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}