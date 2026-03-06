import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Inbox, AlertCircle, Clock, CheckCircle2, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StaffQueryInbox() {
  const { user } = useAuth();
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    fetchQueries();
  }, []);

  const fetchQueries = async () => {
    try {
      const res = await api.get('/queries');
      setQueries(res.data.data);
    } catch (err) {
      toast.error('Failed to load queries');
    } finally {
      setLoading(false);
    }
  };

  const assignToMe = async (id, e) => {
    e.preventDefault();
    try {
      await api.put(`/queries/${id}/assign`);
      toast.success('Query assigned to you');
      fetchQueries();
    } catch (err) {
      toast.error('Failed to assign query');
    }
  };

  const getUrgencyColor = (urgency) => {
    if (urgency === 'Critical' || urgency === 'Emergency') return 'text-red-700 bg-red-100 border border-red-200';
    if (urgency === 'High' || urgency === 'Urgent') return 'text-orange-700 bg-orange-100 border border-orange-200';
    if (urgency === 'Medium') return 'text-amber-700 bg-amber-100 border border-amber-200';
    return 'text-emerald-700 bg-emerald-100 border border-emerald-200';
  };

  const filteredQueries = queries.filter(q => {
    if (filter === 'Unassigned') return !q.assignedTo;
    if (filter === 'My Queries') return q.assignedToId === user?.id;
    if (filter === 'Unresolved') return q.status !== 'Responded';
    return true;
  });

  if (loading) return <div className="p-8">Loading inbox...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <header className="flex justify-between items-end mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <Inbox className="w-8 h-8 text-indigo-600" /> Triage Inbox
          </h1>
          <p className="text-slate-500 mt-2">Manage patient symptom queries and provide medical advice.</p>
        </div>
        <div className="flex gap-2">
          {['All', 'Unassigned', 'My Queries', 'Unresolved'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${filter === f ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}>
              {f}
            </button>
          ))}
        </div>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search ID or symptoms..." className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500" />
          </div>
          <div className="text-sm font-semibold text-slate-500 flex items-center gap-2">
            <Filter className="w-4 h-4" /> Filtered automatically by AI Urgency
          </div>
        </div>

        {filteredQueries.length === 0 ? (
          <div className="p-16 text-center text-slate-500">
            <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-bold text-slate-700">Inbox Zero</h3>
            <p>No queries match your current filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white border-b border-slate-100 text-xs uppercase tracking-wider text-slate-500 font-bold">
                  <th className="px-6 py-4">Query ID & Date</th>
                  <th className="px-6 py-4 hidden md:table-cell">Patient</th>
                  <th className="px-6 py-4">AI Urgency</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredQueries.map(q => (
                  <tr key={q.id} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4">
                      <Link to={`/staff/queries/${q.id}`} className="font-bold text-indigo-600 hover:underline block mb-1">#{q.queryId}</Link>
                      <span className="text-xs text-slate-400 flex items-center gap-1"><Clock className="w-3 h-3"/> {new Date(q.createdAt).toLocaleDateString()}</span>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="font-medium text-slate-800">{q.patient?.name || 'Unknown Patient'}</div>
                    </td>
                    <td className="px-6 py-4">
                      {q.urgencyScore ? (
                        <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${getUrgencyColor(q.urgencyScore)}`}>{q.urgencyScore}</span>
                      ) : <span className="text-slate-400 text-xs">Pending AI</span>}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-600">
                      {q.department || '-'}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 text-xs font-bold rounded-md ${q.status === 'Responded' ? 'bg-emerald-100 text-emerald-700' : q.status === 'Under Review' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'}`}>{q.status}</span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      {q.assignedTo ? (
                        <Link to={`/staff/queries/${q.id}`} className="inline-block px-4 py-1.5 bg-white border border-slate-300 text-slate-700 font-semibold text-xs rounded-md shadow-sm hover:bg-slate-50">View Details</Link>
                      ) : (
                        <button onClick={(e) => assignToMe(q.id, e)} className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-700 font-bold text-xs rounded-md border border-indigo-200 hover:bg-indigo-100 transition-colors">Assign to Me</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
