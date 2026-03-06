/* eslint-disable */

import { Link } from 'react-router-dom';

/**
 * Footer — 4-column layout with brand, links, services, and contact info.
 */
export default function Footer() {
  return (
    <footer className="bg-slate-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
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
              <span className="text-xl font-bold font-display">MediCore AI</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Empowering healthcare with intelligent AI solutions. Secure, reliable, and cutting-edge.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3 mt-6">
              {['twitter', 'linkedin', 'facebook'].map((social) => (
                <a
                  key={social}
                  href="#"
                  aria-label={social}
                  className="flex items-center justify-center h-9 w-9 rounded-lg bg-slate-800 text-slate-400 hover:bg-primary hover:text-white transition-all duration-200"
                >
                  {social === 'twitter' && (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
                  )}
                  {social === 'linkedin' && (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect width="4" height="12" x="2" y="9"/><circle cx="4" cy="4" r="2"/></svg>
                  )}
                  {social === 'facebook' && (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                  )}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold font-display uppercase tracking-wider text-slate-300 mb-4">
              Quick Links
            </h3>
            <ul className="space-y-3">
              {[
                { label: 'Home', to: '/' },
                { label: 'Features', to: '/#features' },
                { label: 'Services', to: '/#services' },
                { label: 'About', to: '/#about' },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.to}
                    className="text-sm text-slate-400 hover:text-primary transition-colors duration-200"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-semibold font-display uppercase tracking-wider text-slate-300 mb-4">
              Services
            </h3>
            <ul className="space-y-3">
              {['Patient Monitoring', 'Medical Records', 'AI Analytics', 'Smart Alerts'].map(
                (item) => (
                  <li key={item}>
                    <span className="text-sm text-slate-400 hover:text-primary transition-colors duration-200 cursor-pointer">
                      {item}
                    </span>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold font-display uppercase tracking-wider text-slate-300 mb-4">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>contact@medicore.ai</li>
              <li>+1 (555) 123-4567</li>
              <li>San Francisco, CA 94102</li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            © 2025 MediCore AI. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-xs text-slate-500 hover:text-primary transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-xs text-slate-500 hover:text-primary transition-colors">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
