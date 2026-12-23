import React, { createContext, useState, useEffect } from 'react';
import { fetchWithCsrf } from '../api/client';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const data = await fetchWithCsrf('/api/auth/me/');
      setUser(data.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = async (username, password) => {
    const data = await fetchWithCsrf('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password })
    });
    setUser(data.user);
    return data;
  };

  const register = async (userData) => {
    const data = await fetchWithCsrf('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    await fetchWithCsrf('/api/auth/logout/', { method: 'POST' });
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
};