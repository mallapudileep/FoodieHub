import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-dark text-white-50 py-4 mt-auto border-top border-secondary">
      <div className="container text-center">
        <p className="mb-1 text-white fw-semibold">
          FoodieHub &copy; {new Date().getFullYear()} - Gourmet Food Ordering & Delivery
        </p>
        <small className="d-block text-muted">
          Session-Secured Cart • Atomic Checkout • Cryptographic HMAC-SHA256 Payment Verification
        </small>
      </div>
    </footer>
  );
}