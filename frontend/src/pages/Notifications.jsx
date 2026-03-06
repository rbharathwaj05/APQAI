import { useAuth } from '../context/AuthContext';
import { Bell, Check, CheckCircle2 } from 'lucide-react';

export default function Notifications() {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useAuth();

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <header className="flex justify-between items-end mb-8 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <Bell className="w-8 h-8 text-cyan-600" /> Notifications
          </h1>
          <p className="text-slate-500 mt-2">Stay updated on your queries and appointments.</p>
        </div>
        <button 
          onClick={markAllNotificationsRead}
          className="text-sm font-medium text-cyan-600 hover:text-cyan-700 flex items-center gap-1 px-3 py-1.5 rounded-md hover:bg-cyan-50 transition-colors"
        >
          <CheckCircle2 className="w-4 h-4" /> Mark all as read
        </button>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        {notifications.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Bell className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-lg font-medium text-slate-700">All caught up!</p>
            <p>You have no new notifications.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {notifications.map(n => (
              <li key={n.id} className={`p-5 transition-colors flex gap-4 ${n.read ? 'bg-white' : 'bg-cyan-50/50'}`}>
                <div className={`mt-1 shrink-0 w-2 h-2 rounded-full ${n.read ? 'bg-transparent' : 'bg-cyan-500'}`} />
                <div className="flex-1">
                  <p className={`text-sm ${n.read ? 'text-slate-600' : 'text-slate-900 font-medium'}`}>{n.message}</p>
                  <p className="text-xs text-slate-400 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                {!n.read && (
                  <button 
                    onClick={() => markNotificationRead(n.id)}
                    className="shrink-0 p-2 text-slate-400 hover:text-cyan-600 hover:bg-cyan-100 rounded-full transition-colors"
                    title="Mark as read"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
