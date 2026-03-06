/**
 * StaffLayout — role-aware sidebar for receptionist, doctor, and admin.
 */

import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, FileText, Calendar, BarChart2,
  LogOut, Menu, X, ShieldCheck
} from 'lucide-react';

function getNavLinks(role) {
  const base = [
    { to: '/staff/queries', icon: FileText, label: 'Query Inbox', roles: ['receptionist', 'doctor', 'admin'] },
    { to: '/staff/appointments', icon: Calendar, label: 'Appointments', roles: ['receptionist', 'doctor', 'admin'] },
    { to: '/admin/dashboard', icon: BarChart2, label: 'Analytics', roles: ['admin'] },
  ];
  return base.filter((l) => l.roles.includes(role));
}

export default function StaffLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navLinks = getNavLinks(user?.role || '');

  const handleLogout = () => {
    logout();
    navigate('/staff/login');
  };

  const roleColor = {
    admin: 'bg-purple-100 text-purple-700',
    doctor: 'bg-teal-100 text-teal-700',
    receptionist: 'bg-blue-100 text-blue-700',
  }[user?.role] || 'bg-slate-100 text-slate-600';

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-slate-900 z-30
        flex flex-col transition-transform duration-300
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:static lg:z-auto
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
            <ShieldCheck size={16} className="text-white" />
          </div>
          <div>
            <span className="font-bold text-white text-sm">MediCore</span>
            <p className="text-slate-400 text-xs capitalize">{user?.role} Portal</p>
          </div>
          <button className="ml-auto lg:hidden text-slate-400" onClick={() => setSidebarOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Nav links */}
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navLinks.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-teal-600 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div className="px-3 py-4 border-t border-slate-800">
          <div className="flex items-center gap-3 px-3 py-2 mb-1">
            <div className="w-8 h-8 rounded-full bg-teal-700 flex items-center justify-center">
              <span className="text-white font-semibold text-sm">{user?.name?.[0]}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <span className={`text-xs px-1.5 py-0.5 rounded capitalize ${roleColor}`}>{user?.role}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-slate-400 hover:bg-red-900/30 hover:text-red-400 transition-colors mt-1"
          >
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-10 bg-white border-b border-slate-100 px-4 sm:px-6 h-14 flex items-center gap-4">
          <button className="lg:hidden text-slate-500" onClick={() => setSidebarOpen(true)}>
            <Menu size={22} />
          </button>
          <h1 className="text-sm font-semibold text-slate-700 capitalize">
            {user?.role} Portal
          </h1>
          <div className="ml-auto flex items-center gap-3">
            <span className="text-xs text-slate-400">{user?.name}</span>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
