import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { Calendar, Clock, MapPin, CheckCircle2, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AppointmentList() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const cancelAppointment = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    try {
      await api.put(`/appointments/${id}/cancel`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) {
      toast.error('Failed to cancel appointment');
    }
  };

  if (loading) return <div className="p-8">Loading appointments...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <header className="flex justify-between items-end mb-8 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
            <Calendar className="w-8 h-8 text-indigo-600" /> My Appointments
          </h1>
          <p className="text-slate-500 mt-2">View and manage your scheduled visits.</p>
        </div>
        <Link to="/appointments/new" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm transition-all focus:ring-2 focus:ring-indigo-500">
          Book Appointment
        </Link>
      </header>

      {appointments.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-12 text-center flex flex-col items-center justify-center">
          <Calendar className="w-16 h-16 text-slate-300 mb-4" />
          <h3 className="text-xl font-bold text-slate-700">No appointments found</h3>
          <p className="text-slate-500 mt-2 mb-6">You have no upcoming or past appointments.</p>
          <Link to="/appointments/new" className="px-6 py-2.5 border-2 border-indigo-600 text-indigo-700 font-bold rounded-lg hover:bg-indigo-50 transition-all">
            Schedule a Visit
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {appointments.map(appt => (
            <div key={appt.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-md transition-shadow flex flex-col">
              <div className={`p-4 border-b flex justify-between items-center ${
                appt.status === 'Cancelled' ? 'bg-red-50 border-red-100' :
                appt.status === 'Completed' ? 'bg-emerald-50 border-emerald-100' : 'bg-indigo-50 border-indigo-100'
              }`}>
                <span className={`text-sm font-bold flex items-center gap-1.5 ${
                  appt.status === 'Cancelled' ? 'text-red-700' :
                  appt.status === 'Completed' ? 'text-emerald-700' : 'text-indigo-700'
                }`}>
                  {appt.status === 'Cancelled' && <XCircle className="w-4 h-4"/>}
                  {appt.status === 'Completed' && <CheckCircle2 className="w-4 h-4"/>}
                  {appt.status === 'Scheduled' && <Clock className="w-4 h-4"/>}
                  {appt.status}
                </span>
                <span className="text-xs font-semibold text-slate-500 bg-white px-2 py-1 rounded-full border shadow-sm">
                  {new Date(appt.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <h3 className="text-lg font-bold text-slate-800 mb-1">Dr. {appt.doctor?.name || 'Unknown'}</h3>
                <p className="text-sm text-indigo-600 font-medium mb-4">{appt.doctor?.department || 'Department Update'}</p>
                
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-slate-600 text-sm">
                    <Clock className="w-4 h-4 text-slate-400" /> {appt.time}
                  </div>
                  <div className="flex items-center gap-3 text-slate-600 text-sm">
                    <MapPin className="w-4 h-4 text-slate-400" /> Main Hospital - Floor 2
                  </div>
                  <div className="flex items-start gap-3 text-slate-600 text-sm">
                    <div className="w-4 h-4 mt-0.5 shrink-0 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center font-bold text-[10px]">R</div> 
                    <p className="line-clamp-2">{appt.reason}</p>
                  </div>
                </div>
                
                <div className="mt-auto pt-4 border-t border-slate-100 flex justify-end">
                  {appt.status === 'Scheduled' && (
                    <button onClick={() => cancelAppointment(appt.id)} className="text-sm text-red-600 font-medium hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-md transition-colors">
                      Cancel Appointment
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
