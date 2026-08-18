import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../utils/api';
import { Calendar, Clock, X, CheckCircle2, AlertCircle, Sparkles, Stethoscope, User, MapPin } from 'lucide-react';

export default function BookingModal({ doctor, isOpen, onClose, onSuccess }) {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(() => {
    const tmrw = new Date(Date.now() + 86400000);
    return tmrw.toISOString().split('T')[0];
  });
  const [slotsData, setSlotsData] = useState({ slots: [], available: false, loading: false });
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successResult, setSuccessResult] = useState(null);

  // Fetch slots whenever selectedDate or doctor changes
  useEffect(() => {
    if (!doctor || !isOpen || !selectedDate) return;

    let isMounted = true;
    async function loadSlots() {
      setSlotsData(prev => ({ ...prev, loading: true }));
      setSelectedSlot(null);
      setErrorMsg('');

      try {
        const data = await apiRequest(`/doctors/${doctor.id}/available-slots?date=${selectedDate}`);
        if (isMounted) {
          setSlotsData({
            slots: data.slots || [],
            available: data.available,
            message: data.message || '',
            loading: false
          });
        }
      } catch (err) {
        if (isMounted) {
          setSlotsData({ slots: [], available: false, message: 'Could not load slots for this day.', loading: false });
        }
      }
    }

    loadSlots();
    return () => { isMounted = false; };
  }, [doctor, selectedDate, isOpen]);

  if (!isOpen || !doctor) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      setErrorMsg('Please log in with a Patient account or use the top Demo Switcher.');
      return;
    }
    if (user.role !== 'patient') {
      setErrorMsg(`You are currently logged in as ${user.role}. Please switch to a Patient account.`);
      return;
    }
    if (!selectedSlot) {
      setErrorMsg('Please pick an available time slot.');
      return;
    }
    if (!reason.trim()) {
      setErrorMsg('Please enter a brief reason for consultation.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      const response = await apiRequest('/appointments/book', {
        method: 'POST',
        body: {
          doctor_id: doctor.id,
          appointment_date: selectedDate,
          appointment_time: selectedSlot.time,
          reason,
          symptoms
        }
      });

      setSuccessResult({
        appointmentId: response.appointmentId,
        date: selectedDate,
        time: selectedSlot.formatted,
        doctorName: doctor.name,
      });

      if (onSuccess) onSuccess(response);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit appointment request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalClose = () => {
    setSuccessResult(null);
    setSelectedSlot(null);
    setReason('');
    setSymptoms('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-100 overflow-hidden transform transition-all duration-300 animate-in fade-in zoom-in-95">
        
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-slate-900 to-cyan-950 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src={doctor.profile_image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80'}
              alt={doctor.name}
              className="w-12 h-12 rounded-xl object-cover border-2 border-cyan-400/40"
            />
            <div>
              <h2 className="text-base font-bold text-white">{doctor.name}</h2>
              <p className="text-xs text-cyan-300 font-medium">{doctor.specialization_name} • ₹{doctor.consultation_fee}</p>
            </div>
          </div>
          <button
            onClick={handleModalClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success View */}
        {successResult ? (
          <div className="p-8 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-slate-900">Request Submitted!</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                Your appointment request for <strong>{doctor.name}</strong> on <strong>{successResult.date} at {successResult.time}</strong> has been forwarded to the Administrator for approval.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                  PENDING APPROVAL
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Location:</span>
                <span className="font-medium text-slate-800">{doctor.clinic_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Consultation Fee:</span>
                <span className="font-bold text-slate-900">₹{doctor.consultation_fee} (Pay at clinic)</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={handleModalClose}
                className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl font-bold text-sm shadow-md transition"
              >
                Done & View Appointments
              </button>
            </div>
          </div>
        ) : (
          /* Booking Form */
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {errorMsg && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* 1. Date Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                1. Select Consultation Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition"
                  required
                />
              </div>
            </div>

            {/* 2. Slot Selection */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                  2. Choose Available Time Slot
                </label>
                {selectedSlot && (
                  <span className="text-xs text-cyan-600 font-bold">
                    Selected: {selectedSlot.formatted}
                  </span>
                )}
              </div>

              {slotsData.loading ? (
                <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin" />
                  Loading available slots...
                </div>
              ) : slotsData.slots.length === 0 ? (
                <div className="py-5 px-4 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                  {slotsData.message || 'No available slots for this day. Please select another date.'}
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-40 overflow-y-auto pr-1">
                  {slotsData.slots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.isAvailable}
                      onClick={() => setSelectedSlot(slot)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center ${
                        selectedSlot?.time === slot.time
                          ? 'bg-cyan-600 text-white border-cyan-600 shadow-md ring-2 ring-cyan-200'
                          : slot.isAvailable
                          ? 'bg-slate-50 hover:bg-cyan-50 text-slate-700 border-slate-200 hover:border-cyan-300'
                          : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through opacity-50'
                      }`}
                    >
                      {slot.formatted}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 3. Reason & Symptoms */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  3. Reason for Consultation *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chest discomfort, skin breakout, routine checkup"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Symptoms & Medical Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Briefly describe severity, duration, or any current medications..."
                  value={symptoms}
                  onChange={(e) => setSymptoms(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting || !selectedSlot}
                className={`w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 ${
                  isSubmitting || !selectedSlot
                    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                    : 'bg-cyan-600 hover:bg-cyan-700 text-white shadow-cyan-600/20'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Submitting Request...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-cyan-200" />
                    Confirm Appointment Request
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
