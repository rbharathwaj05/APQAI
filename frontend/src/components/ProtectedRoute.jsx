/**
 * ProtectedRoute — redirects unauthenticated users to /login.
 * Accepts optional `roles` array for role-based protection.
 */

import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    // Redirect staff to staff login, patients to dashboard
    return <Navigate to={user.role === 'patient' ? '/dashboard' : '/staff/login'} replace />;
  }

  return children;
}
