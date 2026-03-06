/* eslint-disable */

import api from './api';
import { setToken, setUser, clearAuth } from '../utils/auth';
import toast from 'react-hot-toast';

/**
 * Authentication service — login, register, logout.
 * Falls back to mock data when the API is unavailable.
 */

// Mock user for demo when backend is unavailable
const MOCK_USER = {
  id: '1',
  name: 'Dr. Sarah Mitchell',
  email: 'sarah@medicore.ai',
  role: 'Doctor',
};
const MOCK_TOKEN = 'mock-jwt-token-for-demo-purposes';

/** Login user — calls POST /auth/login or uses mock fallback */
export const login = async (email, password) => {
  try {
    const res = await api.post('/auth/login', { email, password });
    const { token, user } = res.data;
    setToken(token);
    setUser(user);
    toast.success(`Welcome back, ${user.name}!`);
    return { success: true, user };
  } catch (err) {
    // If network error (no backend), use mock login
    if (!err.response) {
      setToken(MOCK_TOKEN);
      setUser(MOCK_USER);
      toast.success(`Welcome back, ${MOCK_USER.name}! (Demo Mode)`);
      return { success: true, user: MOCK_USER };
    }
    const message = err.response?.data?.message || 'Login failed. Please try again.';
    toast.error(message);
    return { success: false, message };
  }
};

/** Register user — calls POST /auth/register or uses mock fallback */
export const register = async (name, email, password) => {
  try {
    const res = await api.post('/auth/register', { name, email, password });
    toast.success('Account created successfully! Please sign in.');
    return { success: true };
  } catch (err) {
    // If network error (no backend), simulate success
    if (!err.response) {
      toast.success('Account created successfully! Please sign in. (Demo Mode)');
      return { success: true };
    }
    const message = err.response?.data?.message || 'Registration failed. Please try again.';
    toast.error(message);
    return { success: false, message };
  }
};

/** Logout user — clears all auth data */
export const logout = () => {
  clearAuth();
  toast.success('Signed out successfully.');
};
