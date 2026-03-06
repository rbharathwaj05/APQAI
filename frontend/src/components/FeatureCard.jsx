/* eslint-disable */

/**
 * FeatureCard — reusable card for features/services.
 * Gradient icon background, title, description, and hover lift effect.
 */
export default function FeatureCard({ icon, title, description, gradient }) {
  return (
    <div className="group rounded-2xl bg-card border border-border p-6 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/5 cursor-default">
      <div
        className={`flex items-center justify-center h-14 w-14 rounded-xl ${gradient || 'bg-gradient-to-br from-teal-50 to-teal-100'}`}
      >
        <span className="text-2xl">{icon}</span>
      </div>
      <h3 className="mt-4 text-lg font-semibold font-display text-text">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {description}
      </p>
    </div>
  );
}
