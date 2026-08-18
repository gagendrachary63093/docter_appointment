import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [roleData, setRoleData] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('docpulse_token') || null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch current user details
  const fetchMe = useCallback(async (authToken) => {
    if (!authToken) {
      setUser(null);
      setRoleData(null);
      setLoading(false);
      return;
    }

    try {
      const data = await apiRequest('/auth/me');
      setUser(data.user);
      setRoleData(data.roleData);
    } catch (err) {
      console.warn('Session expired or invalid:', err.message);
      localStorage.removeItem('docpulse_token');
      setToken(null);
      setUser(null);
      setRoleData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!token) return;
    try {
      const data = await apiRequest('/notifications');
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    } catch (err) {
      console.error('Failed to load notifications:', err);
    }
  }, [token]);

  useEffect(() => {
    fetchMe(token);
  }, [token, fetchMe]);

  useEffect(() => {
    if (user) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 15000); // Polling for real-time notifications
      return () => clearInterval(interval);
    }
  }, [user, fetchNotifications]);

  const login = async (email, password) => {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password }
    });
    localStorage.setItem('docpulse_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setRoleData(data.roleData);
    return data;
  };

  const demoLogin = async (email, role) => {
    const data = await apiRequest('/auth/demo-login', {
      method: 'POST',
      body: { email, role }
    });
    localStorage.setItem('docpulse_token', data.token);
    setToken(data.token);
    setUser(data.user);
    setRoleData(data.roleData);
    return data;
  };

  const register = async (formData) => {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: formData
    });
    if (data.token) {
      localStorage.setItem('docpulse_token', data.token);
      setToken(data.token);
      setUser(data.user);
      await fetchMe(data.token);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('docpulse_token');
    setToken(null);
    setUser(null);
    setRoleData(null);
    setNotifications([]);
    setUnreadCount(0);
  };

  const markNotificationRead = async (id) => {
    try {
      await apiRequest(`/notifications/${id}/read`, { method: 'PUT' });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error(err);
    }
  };

  const markAllNotificationsRead = async () => {
    try {
      await apiRequest('/notifications/read-all', { method: 'PUT' });
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        roleData,
        token,
        loading,
        login,
        demoLogin,
        register,
        logout,
        notifications,
        unreadCount,
        fetchNotifications,
        markNotificationRead,
        markAllNotificationsRead,
        refreshUser: () => fetchMe(token)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
