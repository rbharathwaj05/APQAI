import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { Calendar, User, Clock, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react';

export default function AppointmentNew() {
  const [step, setStep] = useState(1);
  const [departments] = useState(['Cardiology', 'Neurology', 'Orthopedics', 'General Practice']);
  const [selectedDept, setSelectedDept] = useState('');
  
  const [doctors, setDoctors] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState('');
  
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  
  const [reason, setReason] = useState('');
  const [booking, setBooking] = useState(false);
  
  const navigate = useNavigate();

  useEffect(() => {
    if (selectedDept && step === 2) {
      setLoadingDocs(true);
      api.get(`/appointments/doctors?department=${selectedDept}`)
        .then(res => setDoctors(res.data.data))
        .catch(() => toast.error('Failed to load doctors'))
        .finally(() => setLoadingDocs(false));
    }
  }, [selectedDept, step]);

  useEffect(() => {
    if (selectedDoc && date && step === 2) {
      setLoadingSlots(true);
      api.get(`/appointments/availability?doctorId=${selectedDoc}&date=${date}`)
        .then(res => setSlots(res.data.data))
        .catch(() => toast.error('Failed to load slots'))
        .finally(() => setLoadingSlots(false));
    }
  }, [selectedDoc, date, step]);

  const handleBook = async () => {
    if (!reason.trim()) { toast.error('Please provide a reason'); return; }
    setBooking(true);
    try {
      await api.post('/appointments', {
        doctorId: selectedDoc, date, time: selectedSlot, reason
      });
      toast.success('Appointment booked successfully!');
      navigate('/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in space-y-6">
      <header className="mb-8 border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
          <Calendar className="w-8 h-8 text-indigo-600" /> Book Appointment
        </h1>
        <p className="text-slate-500 mt-2">Follow the steps to schedule a visit with one of our specialists.</p>
      </header>

      {/* Progress Bar */}
      <div className="flex items-center justify-between mb-8 relative">
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 rounded-full z-0"></div>
        <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 rounded-full z-0 transition-all duration-300" style={{ width: `${((step - 1) / 2) * 100}%` }}></div>
        
        {[1, 2, 3].map(num => (
          <div key={num} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold relative z-10 transition-colors duration-300 ${step >= num ? 'bg-indigo-600 text-white border-4 border-white shadow-sm' : 'bg-slate-200 text-slate-500 border-4 border-white'}`}>
            {step > num ? <CheckCircle className="w-5 h-5" /> : num}
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 md:p-8 min-h-[400px]">
        {step === 1 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-bold text-slate-800 mb-4">1. Select Department</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {departments.map(dept => (
                <button
                  key={dept} onClick={() => setSelectedDept(dept)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${selectedDept === dept ? 'border-indigo-600 bg-indigo-50 text-indigo-900' : 'border-slate-200 hover:border-indigo-300'}`}
                >
                  <div className="font-bold">{dept}</div>
                  <div className="text-sm text-slate-500 mt-1">Specialist doctors available</div>
                </button>
              ))}
            </div>
            <div className="flex justify-end mt-8 pt-4 border-t border-slate-100">
              <button disabled={!selectedDept} onClick={() => setStep(2)} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold rounded-xl transition-all">
                Next Step <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-bold text-slate-800 mb-4">2. Choose Doctor & Time</h2>
            
            <div className="space-y-4">
              <label className="block text-sm font-semibold text-slate-700">Select Doctor ({selectedDept})</label>
              {loadingDocs ? <div className="animate-pulse h-12 bg-slate-100 rounded-xl"></div> : (
                <select value={selectedDoc} onChange={e => { setSelectedDoc(e.target.value); setSelectedSlot(''); }} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none">
                  <option value="">-- Select a doctor --</option>
                  {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.name}</option>)}
                </select>
              )}
            </div>

            {selectedDoc && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <label className="block text-sm font-semibold text-slate-700">Select Date</label>
                <input type="date" min={new Date().toISOString().split('T')[0]} value={date} onChange={e => { setDate(e.target.value); setSelectedSlot(''); }} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none" />
              </div>
            )}

            {date && selectedDoc && (
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <label className="block text-sm font-semibold text-slate-700">Available Slots</label>
                {loadingSlots ? <div className="animate-pulse h-20 bg-slate-100 rounded-xl"></div> : slots.length === 0 ? <p className="text-red-500 text-sm font-medium">No slots available on this date.</p> : (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {slots.map(slot => (
                      <button key={slot} onClick={() => setSelectedSlot(slot)} className={`py-2 rounded-lg text-sm font-semibold text-center border transition-all ${selectedSlot === slot ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-400'}`}>
                        {slot}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-between mt-8 pt-4 border-t border-slate-100">
              <button onClick={() => setStep(1)} className="flex items-center gap-2 px-6 py-2.5 text-slate-600 hover:bg-slate-100 font-semibold rounded-xl transition-all">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button disabled={!selectedSlot} onClick={() => setStep(3)} className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold rounded-xl transition-all">
                Review <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-xl font-bold text-slate-800 mb-4">3. Review & Confirm</h2>
            
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-4">
              <div className="flex items-center gap-3 text-slate-700"><User className="w-5 h-5 text-indigo-600"/> <strong>Doctor:</strong> Dr. {doctors.find(d => d.id === selectedDoc)?.name} ({selectedDept})</div>
              <div className="flex items-center gap-3 text-slate-700"><Calendar className="w-5 h-5 text-indigo-600"/> <strong>Date:</strong> {date}</div>
              <div className="flex items-center gap-3 text-slate-700"><Clock className="w-5 h-5 text-indigo-600"/> <strong>Time:</strong> {selectedSlot}</div>
            </div>

            <div className="space-y-2 pt-4">
              <label className="block text-sm font-semibold text-slate-700">Reason for visit (Required)</label>
              <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} placeholder="Briefly describe why you are scheduling this appointment..." className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none resize-none"></textarea>
            </div>

            <div className="flex justify-between mt-8 pt-4 border-t border-slate-100">
              <button onClick={() => setStep(2)} className="flex items-center gap-2 px-6 py-2.5 text-slate-600 hover:bg-slate-100 font-semibold rounded-xl transition-all">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button disabled={booking || !reason.trim()} onClick={handleBook} className="flex items-center gap-2 px-8 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-md transition-all">
                {booking ? 'Confirming...' : 'Confirm Appointment'} <CheckCircle className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
