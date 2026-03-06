/* eslint-disable */

/**
 * AuthCard — centered card wrapper for auth forms.
 * White card with teal top-border accent, shadow, and logo.
 */
export default function AuthCard({ children, title, subtitle }) {
  return (
    <div className="w-full max-w-md mx-auto">
      <div className="rounded-2xl bg-card border border-border shadow-2xl shadow-primary/5 overflow-hidden">
        {/* Teal accent top border */}
        <div className="h-1 bg-gradient-to-r from-primary via-primary-dark to-accent" />

        <div className="p-8">
          {/* Logo */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-primary text-white">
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
          </div>

          {/* Title & Subtitle */}
          {title && (
            <h1 className="text-2xl font-bold font-display text-center text-text">
              {title}
            </h1>
          )}
          {subtitle && (
            <p className="mt-1 text-sm text-muted text-center">{subtitle}</p>
          )}

          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
