import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, formatDate, formatTimeSlot } from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import {
  Stethoscope,
  Calendar,
  Clock,
  User,
  CheckCircle2,
  AlertCircle,
  FileText,
  Save,
  Settings,
  Plus,
  Trash2,
  Award
} from 'lucide-react';

export default function DoctorDashboard() {
  const { user, roleData, refreshUser } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [availability, setAvailability] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('appointments'); // 'appointments' | 'availability' | 'profile'
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'today' | 'upcoming' | 'pending' | 'completed'

  // Complete consultation modal
  const [completeModalApp, setCompleteModalApp] = useState(null);
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [isSubmittingAction, setIsSubmittingAction] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Doctor Profile Form state
  const [profileForm, setProfileForm] = useState({
    bio: '',
    clinic_name: '',
    qualification: '',
    consultation_fee: 500,
    address: ''
  });

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const fetchDoctorData = async () => {
    try {
      const [apps, avail] = await Promise.all([
        apiRequest('/appointments/doctor'),
        apiRequest('/doctors/my/availability').catch(() => [])
      ]);
      setAppointments(apps || []);
      setAvailability(avail || []);

      if (roleData) {
        setProfileForm({
          bio: roleData.bio || '',
          clinic_name: roleData.clinic_name || '',
          qualification: roleData.qualification || '',
          consultation_fee: roleData.consultation_fee || 500,
          address: roleData.address || ''
        });
      }
    } catch (err) {
      console.error('Failed to load doctor portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoctorData();
  }, [roleData]);

  // Complete Consultation
  const handleMarkCompleted = async () => {
    if (!completeModalApp) return;
    setIsSubmittingAction(true);
    try {
      await apiRequest(`/appointments/${completeModalApp.id}/complete`, {
        method: 'PUT',
        body: { clinical_notes: clinicalNotes }
      });
      showToast(`Consultation for ${completeModalApp.patient_name} marked as completed.`);
      setCompleteModalApp(null);
      setClinicalNotes('');
      await fetchDoctorData();
    } catch (err) {
      alert(err.message || 'Failed to complete consultation');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  // Availability Schedule State
  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const [scheduleList, setScheduleList] = useState([]);

  useEffect(() => {
    if (availability && availability.length > 0) {
      setScheduleList(availability.map(a => ({
        day_of_week: a.day_of_week,
        start_time: a.start_time.substring(0, 5),
        end_time: a.end_time.substring(0, 5),
        slot_duration: a.slot_duration || 30,
        status: Boolean(a.status)
      })));
    } else {
      // Default standard schedule
      setScheduleList(
        ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => ({
          day_of_week: day,
          start_time: '09:00',
          end_time: '17:00',
          slot_duration: 30,
          status: true
        }))
      );
    }
  }, [availability]);

  const handleSaveAvailability = async () => {
    setIsSubmittingAction(true);
    try {
      await apiRequest('/doctors/my/availability', {
        method: 'POST',
        body: { schedule: scheduleList }
      });
      showToast('Weekly availability schedule updated successfully!');
      await fetchDoctorData();
    } catch (err) {
      alert(err.message || 'Failed to update schedule');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSubmittingAction(true);
    try {
      await apiRequest('/auth/profile', {
        method: 'PUT',
        body: profileForm
      });
      showToast('Doctor profile updated successfully!');
      if (refreshUser) refreshUser();
    } catch (err) {
      alert(err.message || 'Failed to update profile');
    } finally {
      setIsSubmittingAction(false);
    }
  };

  // Metrics
  const todayDate = new Date().toISOString().split('T')[0];
  const todayApps = appointments.filter(a => a.appointment_date === todayDate);
  const pendingApps = appointments.filter(a => a.status === 'pending');
  const confirmedApps = appointments.filter(a => a.status === 'confirmed');
  const completedApps = appointments.filter(a => a.status === 'completed');

  const filteredAppointments = appointments.filter(a => {
    if (filterMode === 'today') return a.appointment_date === todayDate;
    if (filterMode === 'upcoming') return a.appointment_date >= todayDate && a.status === 'confirmed';
    if (filterMode === 'pending') return a.status === 'pending';
    if (filterMode === 'completed') return a.status === 'completed';
    return true;
  });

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
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Doctor Practice Portal</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              roleData?.approval_status === 'approved'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
            }`}>
              {roleData?.approval_status === 'approved' ? '✓ Verified Practitioner' : '⏳ Pending Admin Approval'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            {user?.name || 'Doctor'}
          </h1>
          <p className="text-xs text-cyan-200">
            {roleData?.specialization_name} • {roleData?.qualification} • {roleData?.clinic_name}
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 bg-white/10 p-1.5 rounded-2xl backdrop-blur-xs self-start md:self-auto">
          <button
            onClick={() => setActiveTab('appointments')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'appointments' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:text-white'
            }`}
          >
            Appointments
          </button>
          <button
            onClick={() => setActiveTab('availability')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'availability' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:text-white'
            }`}
          >
            Availability Schedule
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'profile' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-300 hover:text-white'
            }`}
          >
            Settings
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-soft">
          <p className="text-[11px] font-bold uppercase text-slate-500 tracking-wider">Today's Queue</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{todayApps.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-amber-200/80 shadow-soft bg-amber-50/20">
          <p className="text-[11px] font-bold uppercase text-amber-700 tracking-wider">Pending Admin Review</p>
          <p className="text-2xl font-black text-amber-700 mt-1">{pendingApps.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-emerald-200/80 shadow-soft bg-emerald-50/20">
          <p className="text-[11px] font-bold uppercase text-emerald-700 tracking-wider">Confirmed Upcoming</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">{confirmedApps.length}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-blue-200/80 shadow-soft bg-blue-50/20">
          <p className="text-[11px] font-bold uppercase text-blue-700 tracking-wider">Treated Consultations</p>
          <p className="text-2xl font-black text-blue-700 mt-1">{completedApps.length}</p>
        </div>
      </div>

      {/* ================= TAB 1: APPOINTMENTS ================= */}
      {activeTab === 'appointments' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
          
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-cyan-600" />
              <h2 className="text-base font-bold text-slate-900">Patient Consultations & Requests</h2>
            </div>

            <div className="flex flex-wrap items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {[
                { id: 'all', label: 'All' },
                { id: 'today', label: "Today's Schedule" },
                { id: 'upcoming', label: 'Upcoming' },
                { id: 'pending', label: 'Pending Requests' },
                { id: 'completed', label: 'Completed' },
              ].map(f => (
                <button
                  key={f.id}
                  onClick={() => setFilterMode(f.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                    filterMode === f.id ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading schedule...</div>
          ) : filteredAppointments.length === 0 ? (
            <div className="p-12 text-center text-slate-400 text-xs">
              No appointments found matching this filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider border-b border-slate-100">
                  <tr>
                    <th className="py-3 px-5">Patient Details</th>
                    <th className="py-3 px-4">Date & Slot</th>
                    <th className="py-3 px-4">Clinical Reason & Symptoms</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Consultation Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAppointments.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/70 transition">
                      
                      {/* Patient Details */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-cyan-100 text-cyan-800 font-bold flex items-center justify-center text-xs shrink-0">
                            {app.patient_name?.charAt(0) || 'P'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{app.patient_name}</p>
                            <p className="text-slate-500 text-[11px]">
                              {app.gender || 'Patient'} • Blood: <span className="font-semibold text-rose-600">{app.blood_group || 'O+'}</span>
                            </p>
                            <p className="text-slate-400 text-[10px]">{app.patient_phone || app.patient_email}</p>
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-semibold text-slate-800">{formatDate(app.appointment_date)}</div>
                        <div className="text-cyan-700 font-bold">{formatTimeSlot(app.appointment_time)}</div>
                      </td>

                      {/* Reason & Symptoms */}
                      <td className="py-4 px-4 max-w-xs">
                        <p className="font-semibold text-slate-800">{app.reason}</p>
                        {app.symptoms && (
                          <p className="text-slate-500 text-[11px] mt-0.5">Symptoms: {app.symptoms}</p>
                        )}
                        {app.admin_note && (
                          <p className="text-[10px] text-cyan-800 bg-cyan-50 p-1 rounded mt-1">Note: {app.admin_note}</p>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <StatusBadge status={app.status} />
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        {app.status === 'confirmed' ? (
                          <button
                            onClick={() => setCompleteModalApp(app)}
                            className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-xs transition"
                          >
                            Mark Completed
                          </button>
                        ) : app.status === 'completed' ? (
                          <span className="text-emerald-700 text-xs font-semibold">✓ Completed</span>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Awaiting Admin Confirmation</span>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: AVAILABILITY MANAGER ================= */}
      {activeTab === 'availability' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Weekly Working Hours & Slot Duration</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Configure which days and hours you accept patient consultations. The system generates individual 30-minute booking slots automatically.
              </p>
            </div>
            <button
              disabled={isSubmittingAction}
              onClick={handleSaveAvailability}
              className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 shrink-0 transition"
            >
              <Save className="w-4 h-4" />
              <span>Save Weekly Schedule</span>
            </button>
          </div>

          <div className="space-y-3">
            {daysOfWeek.map((day) => {
              const current = scheduleList.find(s => s.day_of_week === day) || {
                day_of_week: day,
                start_time: '09:00',
                end_time: '17:00',
                slot_duration: 30,
                status: false
              };

              const updateDay = (field, val) => {
                setScheduleList(prev => {
                  const exists = prev.find(s => s.day_of_week === day);
                  if (exists) {
                    return prev.map(s => s.day_of_week === day ? { ...s, [field]: val } : s);
                  } else {
                    return [...prev, { ...current, [field]: val }];
                  }
                });
              };

              return (
                <div
                  key={day}
                  className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    current.status ? 'bg-cyan-50/30 border-cyan-200/80' : 'bg-slate-50 border-slate-200 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-3 w-40">
                    <input
                      type="checkbox"
                      checked={Boolean(current.status)}
                      onChange={(e) => updateDay('status', e.target.checked)}
                      className="w-4 h-4 text-cyan-600 rounded focus:ring-cyan-500"
                    />
                    <span className="font-bold text-xs text-slate-800">{day}</span>
                  </div>

                  {current.status ? (
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-[11px] font-bold uppercase">From:</span>
                        <input
                          type="time"
                          value={current.start_time}
                          onChange={(e) => updateDay('start_time', e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-[11px] font-bold uppercase">To:</span>
                        <input
                          type="time"
                          value={current.end_time}
                          onChange={(e) => updateDay('end_time', e.target.value)}
                          className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800"
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-[11px] font-bold uppercase">Duration:</span>
                        <select
                          value={current.slot_duration || 30}
                          onChange={(e) => updateDay('slot_duration', Number(e.target.value))}
                          className="bg-white border border-slate-200 rounded-xl px-2.5 py-1 text-xs text-slate-800"
                        >
                          <option value="15">15 mins</option>
                          <option value="30">30 mins (Standard)</option>
                          <option value="45">45 mins</option>
                          <option value="60">60 mins</option>
                        </select>
                      </div>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">Off / Not Available</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 3: DOCTOR PROFILE SETTINGS ================= */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Doctor Profile & Clinic Settings</h2>
            <p className="text-xs text-slate-500 mt-0.5">Keep your credentials, consultation fee, and clinic location updated for patients.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Qualifications</label>
              <input
                type="text"
                required
                value={profileForm.qualification}
                onChange={(e) => setProfileForm({ ...profileForm, qualification: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Consultation Fee (₹)</label>
              <input
                type="number"
                min="100"
                step="50"
                required
                value={profileForm.consultation_fee}
                onChange={(e) => setProfileForm({ ...profileForm, consultation_fee: Number(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Clinic or Hospital Name</label>
            <input
              type="text"
              required
              value={profileForm.clinic_name}
              onChange={(e) => setProfileForm({ ...profileForm, clinic_name: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Clinic Address</label>
            <input
              type="text"
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Professional Bio & Experience</label>
            <textarea
              rows={4}
              value={profileForm.bio}
              onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmittingAction}
              className="px-6 py-2.5 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md transition"
            >
              {isSubmittingAction ? 'Saving...' : 'Update Doctor Profile'}
            </button>
          </div>
        </form>
      )}

      {/* Complete Consultation Modal */}
      {completeModalApp && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-emerald-600">
              <div className="p-2.5 bg-emerald-50 rounded-2xl">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Mark Consultation Completed</h3>
                <p className="text-xs text-slate-500">Patient: {completeModalApp.patient_name} • #{completeModalApp.id}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Clinical Notes, Diagnosis & Prescription Remarks
              </label>
              <textarea
                rows={4}
                placeholder="Prescription details, diagnostic advice, or follow-up instructions..."
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setCompleteModalApp(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                disabled={isSubmittingAction}
                onClick={handleMarkCompleted}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20"
              >
                {isSubmittingAction ? 'Updating...' : 'Confirm Completed'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
