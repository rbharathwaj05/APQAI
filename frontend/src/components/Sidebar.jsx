/* eslint-disable */

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  BarChart3,
  User,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { getUser } from '../utils/auth';
import { logout } from '../services/authService';

/**
 * Sidebar — dashboard navigation with active states, user info, and mobile collapse.
 */
export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = getUser();

  const navItems = [
    { icon: <LayoutDashboard size={20} />, label: 'Dashboard', to: '/dashboard' },
    { icon: <Users size={20} />, label: 'Patient Records', to: '/dashboard/patients' },
    { icon: <BarChart3 size={20} />, label: 'Health Analytics', to: '/dashboard/analytics' },
    { icon: <User size={20} />, label: 'Profile', to: '/dashboard/profile' },
  ];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* Mobile Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="lg:hidden fixed top-4 left-4 z-50 flex items-center justify-center h-10 w-10 rounded-xl bg-card border border-border text-muted hover:text-primary shadow-md transition-all duration-200"
        aria-label="Toggle sidebar"
      >
        {collapsed ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay for mobile */}
      {collapsed && (
        <div
          className="lg:hidden fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          onClick={() => setCollapsed(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 h-full bg-card border-r border-border z-40 flex flex-col transition-all duration-300 ${
          collapsed ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static lg:w-64 w-64`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2 px-6 py-5 border-b border-border">
          <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-primary text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <path d="M12 6v12M6 12h12" />
            </svg>
          </div>
          <span className="text-lg font-bold font-display text-primary">MediCore AI</span>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item, index) => (
            <Link
              key={item.label}
              to={item.to}
              className={`stagger-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive(item.to)
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'text-muted hover:text-primary hover:bg-primary-light/40'
              }`}
              style={{ animationDelay: `${index * 60}ms` }}
              onClick={() => setCollapsed(false)}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="px-3 pb-4 space-y-2">
          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-muted hover:text-danger hover:bg-red-50 transition-all duration-200"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>

          {/* User Info */}
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-surface border border-border">
            <div className="flex items-center justify-center h-9 w-9 rounded-full bg-primary-light text-primary font-semibold text-sm">
              {user?.name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-text truncate">
                {user?.name || 'User'}
              </p>
              <p className="text-xs text-muted truncate">
                {user?.role || 'Member'}
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
