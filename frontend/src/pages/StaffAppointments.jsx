import { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Calendar as CalendarIcon, Clock, CheckCircle, XCircle } from 'lucide-react';

export default function StaffAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'calendar'

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments');
      setAppointments(res.data.data);
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/appointments/${id}/status`, { status });
      toast.success(`Appointment marked as ${status}`);
      fetchAppointments();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  if (loading) return <div className="p-8">Loading schedule...</div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <header className="flex justify-between items-end mb-8 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <CalendarIcon className="w-8 h-8 text-indigo-600" /> Clinic Schedule
          </h1>
          <p className="text-slate-500 mt-2">Manage all patient appointments and update their status.</p>
        </div>
        <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
          <button onClick={() => setViewMode('list')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>List View</button>
          <button onClick={() => setViewMode('calendar')} className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-colors ${viewMode === 'calendar' ? 'bg-white shadow-sm text-indigo-700' : 'text-slate-500 hover:text-slate-700'}`}>Weekly View</button>
        </div>
      </header>

      {viewMode === 'list' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-bold">
                <th className="px-6 py-4">Date & Time</th>
                <th className="px-6 py-4">Patient</th>
                <th className="px-6 py-4">Doctor</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {appointments.map(appt => (
                <tr key={appt.id} className="hover:bg-slate-50/50">
                  <td className="px-6 py-4">
                    <div className="font-bold text-slate-800">{new Date(appt.date).toLocaleDateString()}</div>
                    <div className="text-xs text-indigo-600 font-semibold flex items-center gap-1 mt-1"><Clock className="w-3 h-3"/> {appt.time}</div>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-700">{appt.patient?.name || 'Unknown'}</td>
                  <td className="px-6 py-4 font-medium text-slate-700">Dr. {appt.doctor?.name || 'Unknown'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 text-xs font-bold rounded-lg ${
                      appt.status === 'Scheduled' ? 'bg-blue-100 text-blue-700' :
                      appt.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>{appt.status}</span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    {appt.status === 'Scheduled' && (
                      <>
                        <button onClick={() => updateStatus(appt.id, 'Completed')} className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-semibold text-xs rounded-md border border-emerald-200 transition-colors"><CheckCircle className="w-3 h-3"/> Complete</button>
                        <button onClick={() => updateStatus(appt.id, 'Cancelled')} className="inline-flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 font-semibold text-xs rounded-md border border-red-200 transition-colors"><XCircle className="w-3 h-3"/> Cancel</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center text-slate-500 font-medium">
          <CalendarIcon className="w-16 h-16 mx-auto mb-4 text-slate-300" />
          Weekly Calendar View is a premium feature. <br/> (Interactive calendar rendering requires additional UI library).
        </div>
      )}
    </div>
  );
}
