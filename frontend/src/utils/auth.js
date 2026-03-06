/* eslint-disable */

/**
 * JWT Token & User utilities for localStorage-based authentication.
 */

const TOKEN_KEY = 'hc_token';
const USER_KEY = 'hc_user';

/** Store JWT token */
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);

/** Retrieve JWT token */
export const getToken = () => localStorage.getItem(TOKEN_KEY);

/** Remove JWT token */
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

/** Store user object */
export const setUser = (user) => localStorage.setItem(USER_KEY, JSON.stringify(user));

/** Retrieve user object */
export const getUser = () => {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null');
  } catch {
    return null;
  }
};

/** Remove user object */
export const removeUser = () => localStorage.removeItem(USER_KEY);

/** Check if user is authenticated */
export const isAuthenticated = () => !!getToken();

/** Clear all auth data */
export const clearAuth = () => {
  removeToken();
  removeUser();
};
