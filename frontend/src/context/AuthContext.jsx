/**
 * AuthContext — JWT stored in memory (React state), not localStorage.
 * Provides: user, token, login(), logout(), register()
 */

import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const pollRef = useRef(null);

  // On mount: restore session from sessionStorage (tab-level persistence)
  useEffect(() => {
    const storedToken = sessionStorage.getItem('hc_token');
    const storedUser = sessionStorage.getItem('hc_user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
      api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
    }
    setLoading(false);
  }, []);

  // Notification polling — every 30 seconds when logged in
  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get('/notifications');
      const all = res.data.data || [];
      setNotifications(all);
      setUnreadCount(all.filter((n) => !n.read).length);
    } catch (_) {
      // Silently fail — don't disrupt the user
    }
  }, []);

  useEffect(() => {
    if (token) {
      fetchNotifications();
      pollRef.current = setInterval(fetchNotifications, 30000);
    }
    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, [token, fetchNotifications]);

  const login = useCallback(async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: t, user: u } = res.data.data;
    setToken(t);
    setUser(u);
    api.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    sessionStorage.setItem('hc_token', t);
    sessionStorage.setItem('hc_user', JSON.stringify(u));
    return u;
  }, []);

  const register = useCallback(async (name, email, password) => {
    const res = await api.post('/auth/register', { name, email, password });
    const { token: t, user: u } = res.data.data;
    setToken(t);
    setUser(u);
    api.defaults.headers.common['Authorization'] = `Bearer ${t}`;
    sessionStorage.setItem('hc_token', t);
    sessionStorage.setItem('hc_user', JSON.stringify(u));
    return u;
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setNotifications([]);
    setUnreadCount(0);
    delete api.defaults.headers.common['Authorization'];
    sessionStorage.removeItem('hc_token');
    sessionStorage.removeItem('hc_user');
    if (pollRef.current) clearInterval(pollRef.current);
  }, []);

  const markNotificationRead = useCallback(async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      await fetchNotifications();
    } catch (_) {}
  }, [fetchNotifications]);

  const markAllNotificationsRead = useCallback(async () => {
    try {
      await api.put('/notifications/read-all');
      await fetchNotifications();
    } catch (_) {}
  }, [fetchNotifications]);

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      notifications, unreadCount,
      login, logout, register,
      fetchNotifications,
      markNotificationRead,
      markAllNotificationsRead,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
