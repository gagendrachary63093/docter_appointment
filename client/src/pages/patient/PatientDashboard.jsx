import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, formatDate, formatTimeSlot } from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import {
  Calendar,
  Clock,
  User,
  Plus,
  AlertCircle,
  CheckCircle2,
  XCircle,
  MapPin,
  Stethoscope,
  FileText,
  Activity,
  Droplet
} from 'lucide-react';

export default function PatientDashboard({ setView, setSelectedDoctor, setBookingOpen }) {
  const { user, roleData } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // 'all' | 'pending' | 'confirmed' | 'completed' | 'cancelled'
  const [cancelModalApp, setCancelModalApp] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const fetchAppointments = async () => {
    try {
      const data = await apiRequest('/appointments/patient');
      setAppointments(data || []);
    } catch (err) {
      console.error('Failed to load appointments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const handleCancelAppointment = async () => {
    if (!cancelModalApp) return;
    setActionLoading(true);
    try {
      await apiRequest(`/appointments/${cancelModalApp.id}/cancel`, {
        method: 'PUT',
        body: { reason: cancelReason || 'Cancelled by patient' }
      });
      showToast('Appointment cancelled successfully.');
      setCancelModalApp(null);
      setCancelReason('');
      await fetchAppointments();
    } catch (err) {
      alert(err.message || 'Failed to cancel appointment');
    } finally {
      setActionLoading(false);
    }
  };

  // Metrics
  const total = appointments.length;
  const pending = appointments.filter(a => a.status === 'pending').length;
  const confirmed = appointments.filter(a => a.status === 'confirmed').length;
  const completed = appointments.filter(a => a.status === 'completed').length;
  const cancelled = appointments.filter(a => a.status === 'cancelled').length;

  // Next Upcoming Confirmed Appointment
  const upcoming = appointments.find(a => a.status === 'confirmed');

  const filteredAppointments = activeTab === 'all'
    ? appointments
    : appointments.filter(a => a.status === activeTab);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Toast */}
      {toastMsg && (
        <div className="p-4 bg-emerald-600 text-white rounded-2xl shadow-xl flex items-center justify-between text-xs font-bold animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMsg}</span>
          </div>
          <button onClick={() => setToastMsg('')} className="text-white/80 hover:text-white">✕</button>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
        <div className="space-y-1">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Patient Portal</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Welcome back, {user?.name || 'Patient'}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300 pt-1">
            <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg">
              <Droplet className="w-3.5 h-3.5 text-rose-400" />
              Blood Group: <strong>{roleData?.blood_group || 'O+'}</strong>
            </span>
            <span className="flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg">
              <User className="w-3.5 h-3.5 text-cyan-400" />
              Gender: <strong>{roleData?.gender || 'Male'}</strong>
            </span>
          </div>
        </div>

        <button
          onClick={() => setView('doctors')}
          className="px-5 py-3 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-cyan-950/40 flex items-center gap-2 shrink-0 self-start md:self-auto transition"
        >
          <Plus className="w-4 h-4" />
          <span>Book New Consultation</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-soft">
          <p className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Total Bookings</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{total}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-soft bg-amber-50/20">
          <p className="text-[11px] font-bold uppercase text-amber-700 tracking-wider">Pending Review</p>
          <p className="text-2xl font-black text-amber-700 mt-1">{pending}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-200/80 shadow-soft bg-emerald-50/20">
          <p className="text-[11px] font-bold uppercase text-emerald-700 tracking-wider">Confirmed</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{confirmed}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-200/80 shadow-soft bg-blue-50/20">
          <p className="text-[11px] font-bold uppercase text-blue-700 tracking-wider">Completed</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{completed}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-soft col-span-2 sm:col-span-1">
          <p className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Cancelled</p>
          <p className="text-2xl font-black text-slate-600 mt-1">{cancelled}</p>
        </div>
      </div>

      {/* Upcoming Appointment Hero Card */}
      {upcoming && (
        <div className="bg-gradient-to-br from-cyan-900 to-slate-900 rounded-3xl p-6 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border border-cyan-800/40">
          <div className="flex items-start gap-4">
            <img
              src={upcoming.doctor_image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80'}
              alt={upcoming.doctor_name}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-400/40 shrink-0"
            />
            <div className="space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 rounded-full inline-block">
                Next Upcoming Consultation
              </span>
              <h3 className="text-lg font-bold text-white">{upcoming.doctor_name}</h3>
              <p className="text-xs text-cyan-200">{upcoming.specialization_name} • {upcoming.clinic_name}</p>
              <div className="flex items-center gap-4 text-xs text-slate-300 pt-1">
                <span className="flex items-center gap-1 font-semibold text-white">
                  <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                  {formatDate(upcoming.appointment_date)}
                </span>
                <span className="flex items-center gap-1 font-semibold text-white">
                  <Clock className="w-3.5 h-3.5 text-cyan-400" />
                  {formatTimeSlot(upcoming.appointment_time)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            <button
              onClick={() => setCancelModalApp(upcoming)}
              className="px-4 py-2 bg-white/10 hover:bg-rose-500/20 text-slate-200 hover:text-rose-300 border border-white/20 hover:border-rose-500/40 rounded-xl text-xs font-bold transition"
            >
              Cancel Slot
            </button>
          </div>
        </div>
      )}

      {/* Main Appointments Table Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
        
        {/* Table Filter Tabs */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-600" />
            <h2 className="text-base font-bold text-slate-900">My Consultation History</h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            {[
              { id: 'all', label: 'All' },
              { id: 'pending', label: 'Pending' },
              { id: 'confirmed', label: 'Confirmed' },
              { id: 'completed', label: 'Completed' },
              { id: 'cancelled', label: 'Cancelled' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="p-8 text-center text-xs text-slate-400">Loading appointments...</div>
        ) : filteredAppointments.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-700">No appointments found in this tab.</p>
            <button
              onClick={() => setView('doctors')}
              className="px-4 py-2 bg-cyan-600 text-white rounded-xl text-xs font-bold hover:bg-cyan-700 transition"
            >
              Book an Appointment
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-5">Doctor & Specialty</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Reason & Symptoms</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAppointments.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50/70 transition">
                    
                    {/* Doctor info */}
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <img
                          src={app.doctor_image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80'}
                          alt={app.doctor_name}
                          className="w-10 h-10 rounded-xl object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{app.doctor_name}</p>
                          <p className="text-slate-500 text-[11px]">{app.specialization_name} • {app.clinic_name}</p>
                          <p className="text-[11px] text-cyan-700 font-semibold mt-0.5">Fee: ₹{app.consultation_fee}</p>
                        </div>
                      </div>
                    </td>

                    {/* Date & Time */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-800">{formatDate(app.appointment_date)}</div>
                      <div className="text-slate-500 font-medium">{formatTimeSlot(app.appointment_time)}</div>
                    </td>

                    {/* Reason */}
                    <td className="py-4 px-4 max-w-xs">
                      <p className="font-semibold text-slate-800 truncate">{app.reason}</p>
                      {app.symptoms && (
                        <p className="text-slate-400 text-[11px] truncate">Note: {app.symptoms}</p>
                      )}
                      {app.admin_note && (
                        <p className="text-cyan-700 text-[11px] mt-1 bg-cyan-50 p-1 rounded inline-block">
                          Remark: {app.admin_note}
                        </p>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4 whitespace-nowrap">
                      <StatusBadge status={app.status} />
                    </td>

                    {/* Action */}
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {['pending', 'confirmed'].includes(app.status) ? (
                        <button
                          onClick={() => setCancelModalApp(app)}
                          className="px-3 py-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-xl font-bold transition text-xs"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-slate-400 text-[11px] font-medium">—</span>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Cancellation Modal */}
      {cancelModalApp && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 bg-rose-50 rounded-2xl">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Cancel Appointment?</h3>
                <p className="text-xs text-slate-500">Appointment #{cancelModalApp.id} with {cancelModalApp.doctor_name}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Cancellation Reason</label>
              <textarea
                rows={2}
                placeholder="e.g. Schedule clash, feeling better..."
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-400"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setCancelModalApp(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Keep Appointment
              </button>
              <button
                disabled={actionLoading}
                onClick={handleCancelAppointment}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20"
              >
                {actionLoading ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
