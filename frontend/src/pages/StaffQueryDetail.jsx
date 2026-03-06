import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { ArrowLeft, UserCircle2, Activity, Bot, Send, BrainCircuit } from 'lucide-react';

export default function StaffQueryDetail() {
  const { queryId } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [reply, setReply] = useState('');
  const [generating, setGenerating] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchQuery();
  }, [queryId]);

  const fetchQuery = async () => {
    try {
      const res = await api.get(`/queries/${queryId}`);
      const data = res.data.data;
      setQuery(data);
      if (data.staffReply) setReply(data.staffReply);
    } catch (err) {
      toast.error('Failed to load query details');
      navigate('/staff/queries');
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestReply = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/ollama/suggest-reply', {
        symptoms: query.symptoms,
        analysis: query.summary
      });
      setReply(res.data.data.suggestedReply);
      toast.success('AI drafted a reply');
    } catch (err) {
      toast.error('Failed to generate AI reply');
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmitReply = async () => {
    if (!reply.trim()) { toast.error('Reply cannot be empty'); return; }
    setSubmitting(true);
    try {
      await api.put(`/queries/${query.id}/reply`, { reply });
      toast.success('Reply submitted to patient');
      fetchQuery(); // Refresh status
    } catch (err) {
      toast.error('Failed to submit reply');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="p-8 font-medium">Loading clinical details...</div>;
  if (!query) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <header className="mb-6">
        <Link to="/staff/queries" className="text-sm text-indigo-700 hover:text-indigo-800 flex items-center gap-1 mb-4 font-medium"><ArrowLeft className="w-4 h-4" /> Back to Inbox</Link>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-200 pb-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Query #{query.queryId}</h1>
          </div>
          <div className="flex gap-2">
            <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-md text-sm font-bold border border-slate-200">{query.status}</span>
            {query.urgencyScore && (
              <span className={`px-3 py-1 rounded-md text-sm font-bold border ${query.urgencyScore === 'Emergency' ? 'bg-red-100 text-red-800 border-red-200' : 'bg-amber-100 text-amber-800 border-amber-200'}`}>
                {query.urgencyScore}
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Patient & Clinical Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-800 flex items-center gap-2"><UserCircle2 className="w-5 h-5 text-indigo-500" /> Patient Presentation</h3>
              <span className="text-sm font-medium text-slate-500">{new Date(query.createdAt).toLocaleString()}</span>
            </div>
            <div className="p-6">
              <div className="mb-6 flex gap-6 text-sm">
                <div><span className="text-slate-500 block">Patient Name</span><span className="font-bold text-slate-900">{query.patient?.name}</span></div>
                <div><span className="text-slate-500 block">Age</span><span className="font-bold text-slate-900">
                  {query.patient?.dateOfBirth ? Math.floor((new Date() - new Date(query.patient.dateOfBirth)) / 31557600000) : 'N/A'}
                </span></div>
                <div><span className="text-slate-500 block">Gender</span><span className="font-bold text-slate-900">{query.patient?.gender || 'N/A'}</span></div>
              </div>
              <p className="text-slate-800 whitespace-pre-wrap leading-relaxed text-lg bg-slate-50 p-4 rounded-xl border border-slate-100">{query.symptoms}</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 bg-indigo-50 flex items-center justify-between">
              <h3 className="font-bold text-indigo-900 flex items-center gap-2">Medical Reply</h3>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex justify-end">
                <button 
                  onClick={handleSuggestReply} disabled={generating || submitting || query.status === 'Responded'} 
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-sm"
                >
                  {generating ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"/> : <BrainCircuit className="w-4 h-4 text-cyan-400"/>}
                  {generating ? 'Drafting...' : 'Use AI Draft'}
                </button>
              </div>
              <textarea
                value={reply} onChange={e => setReply(e.target.value)}
                disabled={query.status === 'Responded' || submitting}
                rows={8}
                placeholder="Draft your clinical instructions or reply here..."
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none font-medium text-slate-800 disabled:bg-slate-50 disabled:text-slate-500"
              />
              {query.status !== 'Responded' && (
                <div className="flex justify-end pt-2">
                  <button onClick={handleSubmitReply} disabled={submitting || !reply.trim()} className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl flex items-center gap-2 shadow-md transition-all disabled:opacity-50">
                    <Send className="w-5 h-5" /> Submit to Patient
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: AI Triage Summary */}
        <div className="space-y-6">
          <div className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800 shadow-lg relative overflow-hidden h-full">
             <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500 rounded-full blur-3xl opacity-20 pointer-events-none -mt-10 -mr-10" />
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
               <Bot className="w-4 h-4 text-cyan-400" /> AI Triage Context
             </h3>
             <div className="space-y-6 relative z-10">
               <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Target Department</div>
                  <div className="font-semibold text-cyan-300">{query.department || 'Unrouted'}</div>
               </div>
               <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
                  <div className="text-xs text-slate-500 uppercase tracking-wider mb-2">Automated Clinical Summary</div>
                  <p className="text-sm text-slate-300 leading-relaxed font-medium">{query.summary || 'No summary available.'}</p>
               </div>
               <div className="p-4 rounded-xl border border-indigo-500/30 bg-indigo-500/10">
                  <p className="text-xs text-indigo-300">
                    <strong>Note:</strong> Artificial Intelligence analysis is provided for triage assistance. Final diagnosis requires clinical judgment.
                  </p>
               </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
