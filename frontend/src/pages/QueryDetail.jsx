import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { ArrowLeft, Clock, Activity, FileText, UserCircle2 } from 'lucide-react';

export default function QueryDetail() {
  const { queryId } = useParams();
  const [query, setQuery] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuery = async () => {
      try {
        const res = await api.get(`/queries/${queryId}`);
        setQuery(res.data.data);
      } catch (err) {
        console.error('Failed to load query', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuery();
  }, [queryId]);

  if (loading) return <div className="p-8 font-medium text-slate-500">Loading details...</div>;
  if (!query) return <div className="p-8 text-red-500 font-bold">Query not found</div>;

  const isResponded = query.status === 'Responded';

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <header className="mb-6">
        <Link to="/queries" className="text-sm text-cyan-700 hover:text-cyan-800 flex items-center gap-1 mb-4 font-medium"><ArrowLeft className="w-4 h-4" /> Back to List</Link>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
              Query #{query.queryId}
            </h1>
            <p className="text-slate-500 mt-2 flex items-center gap-2">
              <Clock className="w-4 h-4" /> {new Date(query.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-lg text-sm font-bold border border-slate-200">
              {query.status}
            </span>
            {query.urgencyScore && (
              <span className={`px-3 py-1 rounded-lg text-sm font-bold border ${
                query.urgencyScore === 'Emergency' || query.urgencyScore === 'Critical' ? 'bg-red-100 text-red-800 border-red-200' :
                query.urgencyScore === 'Urgent' || query.urgencyScore === 'High' ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-emerald-100 text-emerald-800 border-emerald-200'
              }`}>
                {query.urgencyScore}
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Core details */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center gap-2 bg-slate-50">
              <UserCircle2 className="w-5 h-5 text-slate-400" />
              <h3 className="font-bold text-slate-800">Your Symptoms</h3>
            </div>
            <div className="p-6">
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed">{query.symptoms}</p>
            </div>
          </div>

          {isResponded && (
            <div className="bg-cyan-50 rounded-2xl shadow-sm border border-cyan-200 overflow-hidden">
              <div className="p-6 border-b border-cyan-100 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-cyan-600 text-white flex items-center justify-center font-bold text-xs shadow-sm">Dr</div>
                  <h3 className="font-bold text-cyan-900">Physician Reply</h3>
                </div>
                {query.respondedAt && <span className="text-xs text-cyan-700 font-medium">{new Date(query.respondedAt).toLocaleDateString()}</span>}
              </div>
              <div className="p-6 bg-white">
                <p className="text-slate-800 whitespace-pre-wrap leading-relaxed font-medium">{query.staffReply}</p>
              </div>
            </div>
          )}
          
          {!isResponded && (
             <div className="bg-slate-50 rounded-xl border border-slate-200 p-6 text-center shadow-inner">
               <Activity className="w-8 h-8 text-slate-300 mx-auto mb-2 opacity-50" />
               <p className="text-slate-500 text-sm font-medium">Your query is currently {query.status.toLowerCase()}. A doctor will reply soon.</p>
             </div>
          )}
        </div>

        {/* AI Sidebar */}
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-lg relative overflow-hidden h-full">
             <div className="absolute -top-10 -right-10 w-32 h-32 bg-cyan-500 rounded-full blur-3xl opacity-20 pointer-events-none" />
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
               <span className="w-2 h-2 rounded-full bg-cyan-500"></span> AI Analysis
             </h3>
             <div className="space-y-5 relative z-10">
               <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Routed Department</div>
                  <div className="font-semibold text-cyan-300">{query.department || 'Processing...'}</div>
               </div>
               <div>
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Clinical Summary</div>
                  <p className="text-sm text-slate-300 leading-relaxed">{query.summary || 'Awaiting analysis...'}</p>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
