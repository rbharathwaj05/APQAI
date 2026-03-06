import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Stethoscope, Send, AlertTriangle, ArrowLeft } from 'lucide-react';

export default function QueryNew() {
  const [symptoms, setSymptoms] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  // Debounced analysis
  useEffect(() => {
    const handler = setTimeout(async () => {
      if (symptoms.trim().length > 10) {
        setAnalyzing(true);
        try {
          const res = await api.post('/ollama/analyze', { text: symptoms });
          setAnalysis(res.data.data);
        } catch (err) {
          // Silent fail for preview
        } finally {
          setAnalyzing(false);
        }
      } else {
        setAnalysis(null);
      }
    }, 1500);
    return () => clearTimeout(handler);
  }, [symptoms]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (symptoms.trim().length < 10) {
      toast.error('Please describe your symptoms in more detail.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/queries', { symptoms });
      toast.success('Query submitted successfully!');
      navigate('/queries');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit query');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-6">
      <header className="mb-6">
        <button onClick={() => navigate('/dashboard')} className="text-sm text-cyan-700 hover:text-cyan-800 flex items-center gap-1 mb-4 font-medium"><ArrowLeft className="w-4 h-4" /> Back to Dashboard</button>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
          <Stethoscope className="w-8 h-8 text-cyan-600" /> Consult Doctor
        </h1>
        <p className="text-slate-500 mt-2">Describe your symptoms below. Our AI will analyze them and route your query to the right specialist.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left: Input Form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">How are you feeling?</label>
              <textarea
                value={symptoms}
                onChange={e => setSymptoms(e.target.value)}
                rows={8}
                placeholder="e.g. I have had a severe headache for 2 days. It feels like throbbing pain behind my eyes... "
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500 focus:bg-white focus:border-cyan-500 outline-none transition-all resize-none shadow-inner"
              />
            </div>
            
            <button
              type="submit" disabled={submitting || symptoms.length < 10}
              className="w-full py-3.5 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {submitting ? 'Submitting...' : <><Send className="w-5 h-5"/> Submit Query</>}
            </button>
            <p className="text-xs text-center text-slate-500 flex items-center justify-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" /> For medical emergencies, call 911 immediately.
            </p>
          </form>
        </div>

        {/* Right: AI Live Preview Panel */}
        <div className="space-y-4">
          <div className="bg-slate-900 rounded-2xl p-6 text-white h-full border border-slate-800 shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500 rounded-full blur-3xl opacity-20 -mr-10 -mt-10 pointer-events-none" />
            
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></span>
              Live AI Analysis
            </h3>

            {symptoms.length < 10 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 pb-12">
                <Stethoscope className="w-12 h-12 mb-3 opacity-50" />
                <p className="text-center text-sm">Start typing to see AI analysis...</p>
              </div>
            ) : analyzing ? (
              <div className="h-full flex flex-col items-center justify-center text-cyan-400 pb-12">
                <div className="w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-3"></div>
                <p className="text-sm font-medium animate-pulse">Analyzing symptoms...</p>
              </div>
            ) : analysis ? (
              <div className="space-y-6 animate-fade-in relative z-10">
                <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
                  <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Triage Urgency</span>
                  <div className={`text-xl font-bold flex items-center gap-2 ${
                    analysis.urgency === 'Emergency' ? 'text-red-400' :
                    analysis.urgency === 'Urgent' ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {analysis.urgency}
                    {analysis.urgency === 'Emergency' && <AlertTriangle className="w-5 h-5" />}
                  </div>
                </div>

                <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
                  <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Routed Department</span>
                  <p className="font-semibold text-slate-200">{analysis.department}</p>
                </div>

                <div className="bg-slate-800/80 rounded-xl p-4 border border-slate-700">
                  <span className="text-xs text-slate-400 uppercase tracking-wider block mb-1">Clinical Summary</span>
                  <p className="text-sm text-slate-300 leading-relaxed">{analysis.summary}</p>
                </div>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-red-400 pb-12">
                <p className="text-sm">Analysis unavailable.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
