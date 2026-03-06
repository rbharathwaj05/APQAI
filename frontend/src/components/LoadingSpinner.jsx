/* eslint-disable */

import { Loader2 } from 'lucide-react';

/**
 * LoadingSpinner — full-page or inline loading indicator.
 * @param {boolean} fullPage - renders full-screen overlay when true
 * @param {string} size - icon size in pixels (default "32")
 */
export default function LoadingSpinner({ fullPage = false, size = '32' }) {
  if (fullPage) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-surface/80 backdrop-blur-sm">
        <div className="flex flex-col items-center gap-3">
          <Loader2
            size={parseInt(size)}
            className="animate-spin text-primary"
          />
          <p className="text-sm font-medium text-muted">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Loader2
      size={parseInt(size)}
      className="animate-spin text-primary"
    />
  );
}
