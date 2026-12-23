import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    password_confirm: ''
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) {
      e.stopPropagation();
      return;
    }

    if (formData.password !== formData.password_confirm) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    if (formData.password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');

    try {
      await register(formData);
      navigate('/', { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-12 col-md-8 col-lg-6">
          <div className="card shadow-sm border-0 p-4 bg-white rounded-3">
            <div className="text-center mb-4">
              <i className="bi bi-person-plus fs-1 text-danger"></i>
              <h3 className="fw-bold mt-2">Create an Account</h3>
              <p className="text-muted small">Join FoodieHub for fast ordering and delivery</p>
            </div>

            {errorMsg && (
              <div className="alert alert-danger d-flex align-items-center" role="alert">
                <i className="bi bi-exclamation-triangle-fill me-2"></i>
                <div>{errorMsg}</div>
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} noValidate className="needs-validation">
              <div className="row g-2 mb-3">
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-semibold" htmlFor="reg-first-name">
                    First Name
                  </label>
                  <input
                    type="text"
                    id="reg-first-name"
                    name="first_name"
                    className="form-control"
                    placeholder="Jane"
                    value={formData.first_name}
                    onChange={handleChange}
                  />
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-semibold" htmlFor="reg-last-name">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="reg-last-name"
                    name="last_name"
                    className="form-control"
                    placeholder="Doe"
                    value={formData.last_name}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold" htmlFor="reg-username">
                  Username <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  id="reg-username"
                  name="username"
                  className="form-control"
                  required
                  placeholder="janedoe"
                  value={formData.username}
                  onChange={handleChange}
                  autoComplete="username"
                />
              </div>

              <div className="mb-3">
                <label className="form-label fw-semibold" htmlFor="reg-email">
                  Email Address <span className="text-danger">*</span>
                </label>
                <input
                  type="email"
                  id="reg-email"
                  name="email"
                  className="form-control"
                  required
                  placeholder="jane@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>

              <div className="row g-2 mb-4">
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-semibold" htmlFor="reg-password">
                    Password <span className="text-danger">*</span>
                  </label>
                  <input
                    type="password"
                    id="reg-password"
                    name="password"
                    className="form-control"
                    required
                    minLength="8"
                    placeholder="Min 8 characters"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                </div>
                <div className="col-12 col-sm-6">
                  <label className="form-label fw-semibold" htmlFor="reg-password-confirm">
                    Confirm Password <span className="text-danger">*</span>
                  </label>
                  <input
                    type="password"
                    id="reg-password-confirm"
                    name="password_confirm"
                    className="form-control"
                    required
                    minLength="8"
                    placeholder="Re-enter password"
                    value={formData.password_confirm}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-foodie w-100 py-2 fw-semibold"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </form>

            <div className="text-center mt-4 border-top pt-3">
              <span className="text-muted small">Already have an account? </span>
              <Link to="/login" className="fw-semibold text-danger text-decoration-none">
                Sign in here
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}