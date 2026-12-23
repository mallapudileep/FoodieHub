import React, { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = location.state?.from?.pathname || '/';

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.stopPropagation();
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      await login(username, password);
      navigate(redirectPath, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-6 col-lg-5">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3">
            <div className="text-center mb-4">
              <i className="bi bi-person-circle fs-1 text-danger"></i>
              <h3 className="fw-bold mt-2">Log In</h3>
              <p className="text-muted small">Access your FoodieHub account</p>
            </div>

            {errorMsg && (
              <div className="alert alert-danger d-flex align-items-center" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                <div>{errorMsg}</div>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} noValidate className="needs-validation">
              <div className="mb-3">
                <label className="form-label fw-semibold" htmlFor="login-username">
                  Username
                </label>
                <input
                  type="text"
                  id="login-username"
                  className="form-control"
                  required
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                />
              </div>

              <div className="mb-4">
                <label className="form-label fw-semibold" htmlFor="login-password">
                  Password
                </label>
                <input
                  type="password"
                  id="login-password"
                  className="form-control"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
              </div>

              <button
                type="submit"
                className="btn btn-foodie w-100 py-2 fw-semibold"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Authenticating...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <div className="text-center mt-4 border-top pt-3">
              <span className="text-muted small">New to FoodieHub? </span>
              <Link to="/register" className="fw-semibold text-danger text-decoration-none">
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}