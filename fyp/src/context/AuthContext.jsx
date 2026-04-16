import React, { createContext, useContext, useState, useEffect } from 'react';
import { apiClient } from '../utils/apiClient';

/**
 * AuthContext - Global authentication state management
 */
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is already logged in on app load
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');

    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
        apiClient.setToken(token);
      } catch (err) {
        console.error('Failed to restore session:', err);
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
      }
    }
    setLoading(false);
  }, []);

  /**
   * Register new user
   */
  const register = async (fullName, email, password, roleId = 3) => {
    try {
      setError(null);
      const response = await apiClient.register(fullName, email, password, roleId);
      const userData = response.user || response;
      setUser(userData);
      localStorage.setItem('userData', JSON.stringify(userData));
      return userData;
    } catch (err) {
      const errorMsg = err.message || 'Registration failed';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  /**
   * Login user
   */
  const login = async (email, password) => {
    try {
      setError(null);
      const response = await apiClient.login(email, password);
      const userData = response.user || response;

      // If backend returns a token, store it
      if (response.token) {
        apiClient.setToken(response.token);
      }

      setUser(userData);
      localStorage.setItem('userData', JSON.stringify(userData));
      return userData;
    } catch (err) {
      const errorMsg = err.message || 'Login failed';
      setError(errorMsg);
      throw new Error(errorMsg);
    }
  };

  /**
   * Logout user
   */
  const logout = async () => {
    try {
      await apiClient.logout();
      setUser(null);
      setError(null);
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      apiClient.setToken(null);
    } catch (err) {
      console.error('Logout error:', err);
      // Still clear local state even if API call fails
      setUser(null);
      localStorage.removeItem('authToken');
      localStorage.removeItem('userData');
      apiClient.setToken(null);
    }
  };

  const value = {
    user,
    loading,
    error,
    setError,
    register,
    login,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook to use auth context
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
