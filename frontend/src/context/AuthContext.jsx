import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [farmerProfile, setFarmerProfile] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('farmdirect_token'));
  const [loading, setLoading] = useState(true);

  // Initialize and check current user
  useEffect(() => {
    async function loadUser() {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await api.getProfile();
        if (data.success && data.user) {
          setUser(data.user);
          if (data.farmerProfile) {
            setFarmerProfile(data.farmerProfile);
          }
        } else {
          logout();
        }
      } catch (err) {
        console.error('Failed to load profile on boot:', err);
        logout();
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, [token]);

  const login = async (credentials) => {
    const data = await api.login(credentials);
    if (data.success) {
      localStorage.setItem('farmdirect_token', data.token);
      setToken(data.token);
      setUser(data.user);
      if (data.farmerProfile) setFarmerProfile(data.farmerProfile);
    }
    return data;
  };

  const register = async (userData) => {
    const data = await api.register(userData);
    if (data.success) {
      localStorage.setItem('farmdirect_token', data.token);
      setToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  const demoLogin = async (role) => {
    const data = await api.demoLogin(role);
    if (data.success) {
      localStorage.setItem('farmdirect_token', data.token);
      setToken(data.token);
      setUser(data.user);
      if (data.farmerProfile) setFarmerProfile(data.farmerProfile);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('farmdirect_token');
    setToken(null);
    setUser(null);
    setFarmerProfile(null);
  };

  const refreshProfile = async () => {
    try {
      const data = await api.getProfile();
      if (data.success && data.user) {
        setUser(data.user);
        if (data.farmerProfile) setFarmerProfile(data.farmerProfile);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const value = {
    user,
    token,
    role: user?.role || 'guest',
    farmerProfile,
    loading,
    isAuthenticated: !!user,
    isFarmer: user?.role === 'farmer',
    isAdmin: user?.role === 'admin',
    isConsumer: user?.role === 'consumer',
    login,
    register,
    demoLogin,
    logout,
    refreshProfile
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
