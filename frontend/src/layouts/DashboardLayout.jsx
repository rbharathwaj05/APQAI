/* eslint-disable */

import Sidebar from '../components/Sidebar';

/**
 * DashboardLayout — persistent sidebar + scrollable main content area.
 */
export default function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-surface">
      <Sidebar />
      <main className="flex-1 lg:ml-0 overflow-auto">
        <div className="page-transition p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
