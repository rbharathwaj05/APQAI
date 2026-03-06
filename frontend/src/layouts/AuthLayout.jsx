/* eslint-disable */

/**
 * AuthLayout — centered card layout on a gradient background for auth forms.
 */
export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-surface via-primary-light/20 to-surface px-4 py-12">
      <div className="page-transition w-full">{children}</div>
    </div>
  );
}
