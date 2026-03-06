/* eslint-disable */

/**
 * StatCard — dashboard metric card with icon, value, label, and trend.
 * Features skeleton loading state and hover animations.
 */
export default function StatCard({ icon, iconBg, value, label, trend, trendUp, loading }) {
  if (loading) {
    return (
      <div className="rounded-2xl bg-card border border-border p-6">
        <div className="flex items-start justify-between">
          <div className="skeleton h-12 w-12 rounded-xl" />
          <div className="skeleton h-5 w-16 rounded-lg" />
        </div>
        <div className="mt-4 skeleton h-8 w-20 rounded-lg" />
        <div className="mt-1 skeleton h-4 w-28 rounded-lg" />
      </div>
    );
  }

  return (
    <div className="group rounded-2xl bg-card border border-border p-6 transition-all duration-200 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/5 cursor-default">
      <div className="flex items-start justify-between">
        <div className={`flex items-center justify-center h-12 w-12 rounded-xl ${iconBg}`}>
          {icon}
        </div>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              trendUp
                ? 'bg-green-50 text-green-600'
                : 'bg-red-50 text-red-600'
            }`}
          >
            {trendUp ? '↑' : '↓'} {trend}
          </span>
        )}
      </div>
      <p className="mt-4 text-3xl font-bold font-display tracking-tight text-text">
        {value}
      </p>
      <p className="mt-1 text-sm text-muted">{label}</p>
    </div>
  );
}
