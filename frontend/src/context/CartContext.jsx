import React, { createContext, useState, useEffect, useCallback } from 'react';
import { fetchWithCsrf } from '../api/client';

export const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState({ items: [], subtotal: '0.00', item_count: 0 });
  const [loading, setLoading] = useState(false);

  const fetchCart = useCallback(async () => {
    try {
      const data = await fetchWithCsrf('/api/cart/');
      setCart(data);
    } catch (err) {
      console.error('Failed to retrieve cart state:', err);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addToCart = async (dishId, quantity = 1) => {
    setLoading(true);
    try {
      const updatedCart = await fetchWithCsrf('/api/cart/', {
        method: 'POST',
        body: JSON.stringify({ dish_id: dishId, quantity })
      });
      setCart(updatedCart);
      return updatedCart;
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (dishId, quantity) => {
    setLoading(true);
    try {
      const updatedCart = await fetchWithCsrf('/api/cart/', {
        method: 'PATCH',
        body: JSON.stringify({ dish_id: dishId, quantity })
      });
      setCart(updatedCart);
      return updatedCart;
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (dishId) => {
    setLoading(true);
    try {
      const updatedCart = await fetchWithCsrf(`/api/cart/?dish_id=${dishId}`, {
        method: 'DELETE'
      });
      setCart(updatedCart);
      return updatedCart;
    } finally {
      setLoading(false);
    }
  };

  const clearCart = async () => {
    setLoading(true);
    try {
      const updatedCart = await fetchWithCsrf('/api/cart/', {
        method: 'DELETE'
      });
      setCart(updatedCart);
      return updatedCart;
    } finally {
      setLoading(false);
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        fetchCart,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart
      }}
    >
      {children}
    </CartContext.Provider>
  );
};