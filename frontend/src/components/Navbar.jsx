import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const cartContext = useContext(CartContext);
  const cartItemCount = cartContext?.cart?.item_count || 0;
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark sticky-top shadow-sm py-3">
      <div className="container">
        <Link className="navbar-brand fw-bold fs-4 d-flex align-items-center" to="/">
          <i className="bi bi-fire text-danger me-2"></i> FoodieHub
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarContent"
          aria-controls="navbarContent"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarContent">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/"><i className="bi bi-book me-1"></i> Menu</Link>
            </li>
            {user?.is_staff && (
              <li className="nav-item dropdown">
                <a
                  className="nav-link dropdown-toggle text-warning fw-semibold"
                  href="#"
                  id="adminDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i className="bi bi-shield-lock me-1"></i> Admin Portal
                </a>
                <ul className="dropdown-menu" aria-labelledby="adminDropdown">
                  <li><Link className="dropdown-item" to="/admin/dishes">Manage Dishes</Link></li>
                  <li><Link className="dropdown-item" to="/admin/orders">Order Management</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><Link className="dropdown-item" to="/admin/reports">Sales Reports</Link></li>
                </ul>
              </li>
            )}
          </ul>

          <ul className="navbar-nav align-items-center gap-2">
            {/* Show Cart ONLY for regular customers, NOT for admins */}
            {!user?.is_staff && (
              <li className="nav-item">
                <Link to="/cart" className="btn btn-outline-light position-relative">
                  <i className="bi bi-cart3 me-1"></i> Cart
                  {cartItemCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                      {cartItemCount}
                      <span className="visually-hidden">items in cart</span>
                    </span>
                  )}
                </Link>
              </li>
            )}

            {user ? (
              <li className="nav-item dropdown">
                <a
                  className="nav-link dropdown-toggle d-flex align-items-center"
                  href="#"
                  id="userDropdown"
                  role="button"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i className="bi bi-person-circle fs-5 me-2 text-light"></i>
                  <span>{user.username}</span>
                  {user.is_staff && (
                    <span className="badge bg-warning text-dark ms-2" style={{ fontSize: '0.7rem' }}>Admin</span>
                  )}
                </a>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="userDropdown">
                  {/* Show 'My Orders' ONLY for customers, NOT for admins */}
                  {!user.is_staff && (
                    <>
                      <li><Link className="dropdown-item" to="/orders">My Orders</Link></li>
                      <li><hr className="dropdown-divider" /></li>
                    </>
                  )}
                  {user.is_staff && (
                    <>
                      <li><Link className="dropdown-item" to="/admin/orders">Customer Orders</Link></li>
                      <li><Link className="dropdown-item" to="/admin/dishes">Menu Management</Link></li>
                      <li><hr className="dropdown-divider" /></li>
                    </>
                  )}
                  <li>
                    <button className="dropdown-item text-danger" onClick={handleLogout}>
                      <i className="bi bi-box-arrow-right me-2"></i> Log Out
                    </button>
                  </li>
                </ul>
              </li>
            ) : (
              <li className="nav-item d-flex gap-2">
                <Link to="/login" className="btn btn-outline-light btn-sm">Log In</Link>
                <Link to="/register" className="btn btn-foodie btn-sm">Sign Up</Link>
              </li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}