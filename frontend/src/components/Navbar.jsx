/* eslint-disable */

import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { isAuthenticated } from '../utils/auth';

/**
 * Navbar — responsive navigation with hamburger menu, sticky with backdrop-blur.
 */
export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  // Detect scroll for glass effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/#services', label: 'Services' },
    { to: '/#features', label: 'Features' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/80 backdrop-blur-xl shadow-sm border-b border-border'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group" aria-label="MediCore AI Home">
            <div className="flex items-center justify-center h-9 w-9 rounded-xl bg-primary text-white transition-transform duration-200 group-hover:scale-105">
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
            <span className="text-xl font-bold font-display text-primary">
              MediCore AI
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.to}
                className="text-sm font-medium text-muted hover:text-primary transition-colors duration-200"
              >
                {link.label}
              </a>
            ))}
            {isAuthenticated() ? (
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors duration-200 shadow-lg shadow-primary/20"
              >
                Dashboard
              </Link>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  to="/login"
                  className="text-sm font-medium text-muted hover:text-primary transition-colors duration-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary-dark transition-colors duration-200 shadow-lg shadow-primary/20"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden flex items-center justify-center h-10 w-10 rounded-xl text-muted hover:text-primary hover:bg-primary-light/50 transition-all duration-200"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            {isOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          isOpen ? 'max-h-80 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="bg-white/95 backdrop-blur-xl border-t border-border px-4 pb-4 space-y-1">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.to}
              className="block py-2.5 px-3 rounded-xl text-sm font-medium text-muted hover:text-primary hover:bg-primary-light/30 transition-all duration-200"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-2 border-t border-border space-y-2">
            {isAuthenticated() ? (
              <Link
                to="/dashboard"
                className="block py-2.5 px-3 rounded-xl bg-primary text-white text-sm font-semibold text-center"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block py-2.5 px-3 rounded-xl text-sm font-medium text-muted hover:text-primary hover:bg-primary-light/30 transition-all duration-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block py-2.5 px-3 rounded-xl bg-primary text-white text-sm font-semibold text-center"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
