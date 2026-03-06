import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import { Activity, Calendar, Clock, Inbox } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ queries: 0, appointments: 0 });
  const [recentQueries, setRecentQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [queriesRes, apptRes] = await Promise.all([
          api.get('/queries'),
          api.get('/appointments')
        ]);
        
        const queries = queriesRes.data.data;
        const appts = apptRes.data.data;
        
        setStats({
          queries: queries.length,
          appointments: appts.filter(a => a.status !== 'Cancelled' && a.status !== 'Completed').length
        });
        
        setRecentQueries(queries.slice(0, 3));
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    
    fetchDashboardData();
  }, []);

  if (loading) return <div className="p-8"><div className="animate-pulse bg-slate-200 h-8 w-48 rounded mb-6"></div></div>;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in">
      <header>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome, {user?.name.split(' ')[0]}</h1>
        <p className="text-slate-500 mt-1">Here is the latest update on your healthcare timeline.</p>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Active Queries" value={stats.queries} icon={Inbox} color="text-cyan-600" bgColor="bg-cyan-50" />
        <StatCard title="Upcoming Appointments" value={stats.appointments} icon={Calendar} color="text-indigo-600" bgColor="bg-indigo-50" />
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center">
              <h2 className="font-bold text-lg text-slate-800 flex items-center gap-2">
                <Activity className="h-5 w-5 text-cyan-600" /> Recent Queries
              </h2>
              <Link to="/queries" className="text-sm font-semibold text-cyan-600 hover:text-cyan-700">View All</Link>
            </div>
            {recentQueries.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <p>You have no recent queries.</p>
                <Link to="/queries/new" className="mt-4 inline-block px-4 py-2 bg-cyan-50 text-cyan-700 font-medium rounded-lg hover:bg-cyan-100 transition-colors">Submit a Query</Link>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recentQueries.map(q => (
                  <li key={q.id}>
                    <Link to={`/queries/${q.id}`} className="block px-6 py-4 hover:bg-slate-50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-semibold text-slate-900 tracking-tight">Query #{q.queryId}</span>
                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                          q.status === 'Submitted' ? 'bg-amber-100 text-amber-800' :
                          q.status === 'Under Review' ? 'bg-blue-100 text-blue-800' :
                          'bg-emerald-100 text-emerald-800'
                        }`}>{q.status}</span>
                      </div>
                      <p className="text-sm text-slate-600 truncate">{q.summary || q.symptoms}</p>
                      <div className="mt-2 text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {new Date(q.createdAt).toLocaleDateString()}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <h3 className="font-bold text-lg text-slate-800 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link to="/queries/new" className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-cyan-300 hover:bg-cyan-50 transition-all text-slate-700 font-medium">
                <div className="w-10 h-10 rounded-lg bg-cyan-100 text-cyan-600 flex items-center justify-center"><Inbox className="w-5 h-5"/></div>
                Submit Symptom Query
              </Link>
              <Link to="/appointments/new" className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 transition-all text-slate-700 font-medium">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center"><Calendar className="w-5 h-5"/></div>
                Book Appointment
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
