import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Clock, CheckCircle2, AlertCircle, FileText, ChevronRight } from 'lucide-react';

export default function QueryList() {
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQueries = async () => {
      try {
        const res = await api.get('/queries');
        setQueries(res.data.data);
      } catch (err) {
        console.error('Failed to fetch queries', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQueries();
  }, []);

  const getUrgencyColor = (urgency) => {
    if (urgency === 'Critical' || urgency === 'Emergency') return 'text-red-700 bg-red-100 border border-red-200';
    if (urgency === 'High' || urgency === 'Urgent') return 'text-orange-700 bg-orange-100 border border-orange-200';
    if (urgency === 'Medium') return 'text-amber-700 bg-amber-100 border border-amber-200';
    return 'text-emerald-700 bg-emerald-100 border border-emerald-200';
  };

  const getStatusIcon = (status) => {
    if (status === 'Responded') return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    if (status === 'Submitted') return <Clock className="w-5 h-5 text-slate-400" />;
    return <AlertCircle className="w-5 h-5 text-blue-500" />;
  };

  if (loading) return <div className="p-8">Loading queries...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <header className="flex justify-between items-end mb-8 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <FileText className="w-8 h-8 text-cyan-600" /> My Queries
          </h1>
          <p className="text-slate-500 mt-2">Track the status of your symptom submissions.</p>
        </div>
        <Link to="/queries/new" className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white font-semibold rounded-lg shadow-sm transition-all focus:ring-2 focus:ring-cyan-500 focus:ring-opacity-50">
          New Query
        </Link>
      </header>

      {queries.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center justify-center">
          <FileText className="w-16 h-16 text-slate-300 mb-4" />
          <h3 className="text-xl font-bold text-slate-700">No queries found</h3>
          <p className="text-slate-500 mt-2 mb-6">You haven't submitted any health queries yet.</p>
          <Link to="/queries/new" className="px-6 py-2.5 border-2 border-cyan-600 text-cyan-700 font-bold rounded-lg hover:bg-cyan-50 transition-all">
            Consult Doctor Now
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <ul className="divide-y divide-slate-100">
            {queries.map(q => (
              <li key={q.id}>
                <Link to={`/queries/${q.id}`} className="flex flex-col md:flex-row items-start md:items-center p-6 hover:bg-slate-50 transition-colors gap-4">
                  <div className="flex-shrink-0 mt-1 md:mt-0">
                    {getStatusIcon(q.status)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="font-bold text-slate-900 truncate">#{q.queryId}</span>
                      <span className={`px-2.5 py-0.5 text-xs font-bold rounded-full ${getUrgencyColor(q.urgencyScore)}`}>
                        {q.urgencyScore || 'Pending'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 truncate max-w-xl">{q.summary || q.symptoms}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400 mt-2 font-medium">
                      <span>{new Date(q.createdAt).toLocaleDateString()}</span>
                      {q.department && (
                        <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span>{q.department}</span>
                      )}
                    </div>
                  </div>
                  <div className="hidden md:flex items-center gap-4">
                    <span className="text-sm font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-lg">{q.status}</span>
                    <ChevronRight className="w-5 h-5 text-slate-300" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
