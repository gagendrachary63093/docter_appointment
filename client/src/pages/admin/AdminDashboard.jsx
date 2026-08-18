import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { apiRequest, formatDate, formatTimeSlot } from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import {
  ShieldCheck,
  Users,
  Stethoscope,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Activity,
  Layers,
  Search,
  Plus,
  ArrowRight,
  FileCheck,
  TrendingUp,
  Award
} from 'lucide-react';

export default function AdminDashboard() {
  const { user } = useAuth();
  const [statsData, setStatsData] = useState(null);
  const [activeTab, setActiveTab] = useState('approvals'); // 'approvals' | 'doctor_approvals' | 'all_appointments' | 'users' | 'specialties' | 'logs'
  const [loading, setLoading] = useState(true);

  // Lists
  const [pendingAppointments, setPendingAppointments] = useState([]);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [allAppointments, setAllAppointments] = useState([]);
  const [allDoctors, setAllDoctors] = useState([]);
  const [allPatients, setAllPatients] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [specializations, setSpecializations] = useState([]);

  // Search & Filter in all appointments tab
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('all');

  // Modals & Action States
  const [rejectAppModal, setRejectAppModal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectDocModal, setRejectDocModal] = useState(null);
  const [docRejectionReason, setDocRejectionReason] = useState('');
  const [newSpecModal, setNewSpecModal] = useState(false);
  const [newSpecForm, setNewSpecForm] = useState({ name: '', icon: 'HeartPulse', description: '' });

  const [actionLoading, setActionLoading] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 4000);
  };

  const fetchAllAdminData = async () => {
    try {
      const [stats, pDocs, pApps, allApps, docs, pats, logs, specs] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/pending-doctors'),
        apiRequest('/admin/appointments?status=pending'),
        apiRequest('/admin/appointments'),
        apiRequest('/admin/doctors'),
        apiRequest('/admin/patients'),
        apiRequest('/admin/activity-logs'),
        apiRequest('/specializations')
      ]);

      setStatsData(stats);
      setPendingDoctors(pDocs || []);
      setPendingAppointments(pApps || []);
      setAllAppointments(allApps || []);
      setAllDoctors(docs || []);
      setAllPatients(pats || []);
      setActivityLogs(logs || []);
      setSpecializations(specs || []);
    } catch (err) {
      console.error('Failed to load admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllAdminData();
  }, []);

  // 1. Approve Appointment
  const handleApproveAppointment = async (appId) => {
    setActionLoading(true);
    try {
      await apiRequest(`/admin/appointments/${appId}/approve`, {
        method: 'PUT',
        body: { admin_note: 'Verified and approved by Administrator.' }
      });
      showToast(`Appointment #${appId} approved successfully.`);
      await fetchAllAdminData();
    } catch (err) {
      alert(err.message || 'Failed to approve appointment');
    } finally {
      setActionLoading(false);
    }
  };

  // 2. Reject Appointment
  const handleRejectAppointment = async () => {
    if (!rejectAppModal) return;
    setActionLoading(true);
    try {
      await apiRequest(`/admin/appointments/${rejectAppModal.id}/reject`, {
        method: 'PUT',
        body: { rejection_reason: rejectionReason || 'Doctor unavailable or scheduling conflict.' }
      });
      showToast(`Appointment #${rejectAppModal.id} was rejected.`);
      setRejectAppModal(null);
      setRejectionReason('');
      await fetchAllAdminData();
    } catch (err) {
      alert(err.message || 'Failed to reject appointment');
    } finally {
      setActionLoading(false);
    }
  };

  // 3. Approve Doctor
  const handleApproveDoctor = async (docId, docName) => {
    setActionLoading(true);
    try {
      await apiRequest(`/admin/doctors/${docId}/approve`, { method: 'PUT' });
      const displayName = docName.startsWith('Dr.') ? docName : `Dr. ${docName}`;
      showToast(`${displayName} has been approved and activated!`);
      await fetchAllAdminData();
    } catch (err) {
      alert(err.message || 'Failed to approve doctor');
    } finally {
      setActionLoading(false);
    }
  };

  // 4. Reject Doctor
  const handleRejectDoctor = async () => {
    if (!rejectDocModal) return;
    setActionLoading(true);
    try {
      await apiRequest(`/admin/doctors/${rejectDocModal.id}/reject`, {
        method: 'PUT',
        body: { reason: docRejectionReason || 'Credentials or registration number unverified.' }
      });
      const displayName = rejectDocModal.name.startsWith('Dr.') ? rejectDocModal.name : `Dr. ${rejectDocModal.name}`;
      showToast(`Doctor application for ${displayName} was rejected.`);
      setRejectDocModal(null);
      setDocRejectionReason('');
      await fetchAllAdminData();
    } catch (err) {
      alert(err.message || 'Failed to reject doctor');
    } finally {
      setActionLoading(false);
    }
  };

  // 5. Add Specialization
  const handleAddSpecialization = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      await apiRequest('/specializations', {
        method: 'POST',
        body: newSpecForm
      });
      showToast('Specialization added successfully!');
      setNewSpecModal(false);
      setNewSpecForm({ name: '', icon: 'HeartPulse', description: '' });
      await fetchAllAdminData();
    } catch (err) {
      alert(err.message || 'Failed to add specialization');
    } finally {
      setActionLoading(false);
    }
  };

  const metrics = statsData?.metrics || {
    totalPatients: 0,
    totalDoctors: 0,
    pendingDoctors: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    confirmedAppointments: 0,
    completedAppointments: 0,
    cancelledAppointments: 0,
    rejectedAppointments: 0
  };

  const filteredAllAppointments = allAppointments.filter(a => {
    const matchStatus = appStatusFilter === 'all' || a.status === appStatusFilter;
    const matchSearch = !appSearch ||
      a.doctor_name?.toLowerCase().includes(appSearch.toLowerCase()) ||
      a.patient_name?.toLowerCase().includes(appSearch.toLowerCase()) ||
      a.specialization_name?.toLowerCase().includes(appSearch.toLowerCase()) ||
      a.reason?.toLowerCase().includes(appSearch.toLowerCase());
    return matchStatus && matchSearch;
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
      <div className="bg-gradient-to-r from-slate-950 via-purple-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl border border-purple-900/30">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-wider">System Administration</span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
              Master Admin Mode
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Hospital Operations Control Center
          </h1>
          <p className="text-xs text-slate-300">
            Real-time appointment approval engine, doctor credential verification, and user management.
          </p>
        </div>

        {/* Quick Action Alerts */}
        <div className="flex items-center gap-3">
          {metrics.pendingAppointments > 0 && (
            <button
              onClick={() => setActiveTab('approvals')}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md transition"
            >
              <Clock className="w-4 h-4" />
              <span>{metrics.pendingAppointments} Pending Bookings</span>
            </button>
          )}
          {metrics.pendingDoctors > 0 && (
            <button
              onClick={() => setActiveTab('doctor_approvals')}
              className="px-3.5 py-2 bg-purple-500 hover:bg-purple-600 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md transition"
            >
              <Stethoscope className="w-4 h-4" />
              <span>{metrics.pendingDoctors} Doctor Approvals</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-soft">
          <p className="text-[10px] font-bold uppercase text-slate-500 truncate">Total Patients</p>
          <p className="text-xl font-black text-slate-900 mt-1">{metrics.totalPatients}</p>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-soft">
          <p className="text-[10px] font-bold uppercase text-slate-500 truncate">Total Doctors</p>
          <p className="text-xl font-black text-slate-900 mt-1">{metrics.totalDoctors}</p>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-purple-200 shadow-soft bg-purple-50/30">
          <p className="text-[10px] font-bold uppercase text-purple-700 truncate">Pending Docs</p>
          <p className="text-xl font-black text-purple-700 mt-1">{metrics.pendingDoctors}</p>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/80 shadow-soft">
          <p className="text-[10px] font-bold uppercase text-slate-500 truncate">Total Apps</p>
          <p className="text-xl font-black text-slate-900 mt-1">{metrics.totalAppointments}</p>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-amber-200 shadow-soft bg-amber-50/40">
          <p className="text-[10px] font-bold uppercase text-amber-700 truncate">Pending Apps</p>
          <p className="text-xl font-black text-amber-700 mt-1">{metrics.pendingAppointments}</p>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-emerald-200 shadow-soft bg-emerald-50/40">
          <p className="text-[10px] font-bold uppercase text-emerald-700 truncate">Confirmed</p>
          <p className="text-xl font-black text-emerald-700 mt-1">{metrics.confirmedAppointments}</p>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-blue-200 shadow-soft bg-blue-50/40">
          <p className="text-[10px] font-bold uppercase text-blue-700 truncate">Completed</p>
          <p className="text-xl font-black text-blue-700 mt-1">{metrics.completedAppointments}</p>
        </div>
        <div className="bg-white p-3.5 rounded-2xl border border-rose-200 shadow-soft bg-rose-50/40">
          <p className="text-[10px] font-bold uppercase text-rose-700 truncate">Rejected/Canc</p>
          <p className="text-xl font-black text-rose-700 mt-1">{metrics.rejectedAppointments + metrics.cancelledAppointments}</p>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { id: 'approvals', label: 'Appointment Approval Queue', count: pendingAppointments.length, badgeColor: 'bg-amber-100 text-amber-800' },
          { id: 'doctor_approvals', label: 'Doctor Approvals', count: pendingDoctors.length, badgeColor: 'bg-purple-100 text-purple-800' },
          { id: 'all_appointments', label: 'All Appointments' },
          { id: 'users', label: 'Doctors & Patients Directory' },
          { id: 'specialties', label: 'Specializations' },
          { id: 'logs', label: 'System Audit Logs' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all ${
              activeTab === tab.id
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/80'
            }`}
          >
            <span>{tab.label}</span>
            {tab.count !== undefined && tab.count > 0 && (
              <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${tab.badgeColor}`}>
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: APPOINTMENT APPROVAL ENGINE ================= */}
      {activeTab === 'approvals' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="p-5 bg-amber-50/40 border-b border-amber-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-600" />
                <span>Pending Patient Appointment Requests ({pendingAppointments.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review patient consultation requests and Accept or Reject with customized administrative remarks.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading requests...</div>
          ) : pendingAppointments.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <p className="text-sm font-bold text-slate-800">All caught up!</p>
              <p className="text-xs text-slate-500">There are no pending appointment requests awaiting review.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingAppointments.map((app) => (
                <div key={app.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition">
                  
                  {/* Left info */}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs text-slate-900">Appointment #{app.id}</span>
                      <StatusBadge status={app.status} size="sm" />
                      <span className="text-xs text-slate-400">• Requested on {formatDate(app.created_at)}</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {/* Patient */}
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                        <p className="text-[10px] uppercase font-bold text-slate-400">Patient Details</p>
                        <p className="font-bold text-slate-900 mt-0.5">{app.patient_name}</p>
                        <p className="text-slate-500">{app.gender || 'Patient'} • Blood: <strong>{app.blood_group || 'O+'}</strong></p>
                        <p className="text-slate-400">{app.patient_phone || app.patient_email}</p>
                      </div>

                      {/* Doctor */}
                      <div className="p-3 bg-cyan-50/40 rounded-xl border border-cyan-100">
                        <p className="text-[10px] uppercase font-bold text-cyan-700">Requested Doctor</p>
                        <p className="font-bold text-slate-900 mt-0.5">{app.doctor_name}</p>
                        <p className="text-cyan-800 font-medium">{app.specialization_name} • {app.clinic_name}</p>
                        <p className="text-slate-700 font-bold">Fee: ₹{app.consultation_fee}</p>
                      </div>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1">
                      <div className="flex items-center gap-4 text-slate-700 font-semibold">
                        <span>🗓️ Slot Date: <strong>{formatDate(app.appointment_date)}</strong></span>
                        <span>⏰ Time: <strong>{formatTimeSlot(app.appointment_time)}</strong></span>
                      </div>
                      <p className="text-slate-800"><strong>Reason:</strong> {app.reason}</p>
                      {app.symptoms && (
                        <p className="text-slate-500"><strong>Symptoms:</strong> {app.symptoms}</p>
                      )}
                    </div>
                  </div>

                  {/* Right Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                    <button
                      disabled={actionLoading}
                      onClick={() => setRejectAppModal(app)}
                      className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold text-xs transition"
                    >
                      Reject Request
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleApproveAppointment(app.id)}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-600/20 transition flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve & Confirm</span>
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: DOCTOR APPROVALS ================= */}
      {activeTab === 'doctor_approvals' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden">
          <div className="p-5 bg-purple-50/40 border-b border-purple-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Stethoscope className="w-5 h-5 text-purple-600" />
                <span>Doctor Registration Applications ({pendingDoctors.length})</span>
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Verify medical registration license numbers before allowing practitioners to accept patient bookings.
              </p>
            </div>
          </div>

          {pendingDoctors.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
              <p className="text-sm font-bold text-slate-800">No pending doctor registrations.</p>
              <p className="text-xs text-slate-500">All registered medical practitioners are currently verified.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {pendingDoctors.map((doc) => (
                <div key={doc.id} className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition">
                  <div className="flex items-start gap-4">
                    <img
                      src={doc.profile_image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80'}
                      alt={doc.name}
                      className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-900">{doc.name}</h3>
                        <span className="text-[10px] font-bold uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
                          Pending Verification
                        </span>
                      </div>
                      <p className="text-xs text-purple-700 font-semibold">{doc.specialization_name} • {doc.qualification}</p>
                      <p className="text-xs text-slate-600">
                        License #: <span className="font-mono font-bold text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">{doc.license_number}</span> • Exp: {doc.experience_years} yrs • Fee: ₹{doc.consultation_fee}
                      </p>
                      <p className="text-xs text-slate-400">{doc.clinic_name} — {doc.address}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end lg:self-center">
                    <button
                      disabled={actionLoading}
                      onClick={() => setRejectDocModal(doc)}
                      className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold text-xs transition"
                    >
                      Reject Application
                    </button>
                    <button
                      disabled={actionLoading}
                      onClick={() => handleApproveDoctor(doc.id, doc.name)}
                      className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md transition flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve Doctor</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 3: ALL APPOINTMENTS ================= */}
      {activeTab === 'all_appointments' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft overflow-hidden space-y-4 p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">All System Appointments ({allAppointments.length})</h2>
              <p className="text-xs text-slate-500">Live directory of all patient consultations across hospitals</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by patient, doctor, reason..."
                  value={appSearch}
                  onChange={(e) => setAppSearch(e.target.value)}
                  className="bg-transparent focus:outline-none text-slate-800"
                />
              </div>

              <select
                value={appStatusFilter}
                onChange={(e) => setAppStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto border-t border-slate-100">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-600 uppercase font-bold text-[10px] tracking-wider border-b border-slate-100">
                <tr>
                  <th className="py-3 px-4">Appt #</th>
                  <th className="py-3 px-4">Patient</th>
                  <th className="py-3 px-4">Doctor & Specialty</th>
                  <th className="py-3 px-4">Date & Time</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAllAppointments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-4 font-bold text-slate-900">#{a.id}</td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-800">{a.patient_name}</p>
                      <p className="text-slate-400 text-[11px]">{a.patient_phone}</p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-bold text-slate-800">{a.doctor_name}</p>
                      <p className="text-slate-500 text-[11px]">{a.specialization_name}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="font-medium text-slate-800">{formatDate(a.appointment_date)}</p>
                      <p className="text-slate-500">{formatTimeSlot(a.appointment_time)}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <StatusBadge status={a.status} size="sm" />
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-500 text-[11px] max-w-xs truncate">
                      {a.admin_note || a.rejection_reason || a.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 4: USERS DIRECTORY ================= */}
      {activeTab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Doctors Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-5 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-cyan-600" />
              <span>Registered Doctors ({allDoctors.length})</span>
            </h3>
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold sticky top-0">
                  <tr>
                    <th className="py-2 px-3">Doctor</th>
                    <th className="py-2 px-2">Specialty</th>
                    <th className="py-2 px-2">License</th>
                    <th className="py-2 px-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allDoctors.map(d => (
                    <tr key={d.id}>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{d.name}</td>
                      <td className="py-2.5 px-2 text-slate-600">{d.specialization_name}</td>
                      <td className="py-2.5 px-2 font-mono text-[10px]">{d.license_number}</td>
                      <td className="py-2.5 px-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          d.approval_status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {d.approval_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Patients Table */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-5 space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>Registered Patients ({allPatients.length})</span>
            </h3>
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 text-[10px] uppercase font-bold sticky top-0">
                  <tr>
                    <th className="py-2 px-3">Patient</th>
                    <th className="py-2 px-2">Blood</th>
                    <th className="py-2 px-2">Contact</th>
                    <th className="py-2 px-2">Total Appts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {allPatients.map(p => (
                    <tr key={p.id}>
                      <td className="py-2.5 px-3 font-semibold text-slate-900">{p.name}</td>
                      <td className="py-2.5 px-2 font-bold text-rose-600">{p.blood_group || 'O+'}</td>
                      <td className="py-2.5 px-2 text-slate-500">{p.phone || p.email}</td>
                      <td className="py-2.5 px-2 font-bold text-slate-700">{p.total_appointments || 0}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* ================= TAB 5: SPECIALIZATIONS ================= */}
      {activeTab === 'specialties' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Hospital Medical Specialties</h2>
              <p className="text-xs text-slate-500">Configure medical specialties and doctor classifications.</p>
            </div>
            <button
              onClick={() => setNewSpecModal(true)}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Specialty</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {specializations.map(s => (
              <div key={s.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-slate-900">{s.name}</span>
                  <span className="text-[10px] font-bold bg-cyan-100 text-cyan-800 px-2 py-0.5 rounded-full">
                    {s.doctor_count || 1} Doctors
                  </span>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">{s.description || 'Clinical specialty care'}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= TAB 6: AUDIT LOGS ================= */}
      {activeTab === 'logs' && (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">Administrative Audit Activity Stream</h2>
            <p className="text-xs text-slate-500">Immutable trace log of all administrative decisions, approvals, and rejections</p>
          </div>

          <div className="divide-y divide-slate-100">
            {activityLogs.map(log => (
              <div key={log.id} className="py-3 flex items-start justify-between gap-4 text-xs">
                <div className="flex items-start gap-3">
                  <div className="p-1.5 rounded-lg bg-slate-100 text-slate-700 mt-0.5">
                    <Activity className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">{log.action}</p>
                    <p className="text-slate-500">{log.description}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">By {log.admin_name || 'Admin'}</p>
                  </div>
                </div>
                <span className="text-[10px] text-slate-400 whitespace-nowrap shrink-0">
                  {log.created_at ? new Date(log.created_at).toLocaleString() : 'Recent'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rejection Modal for Appointment */}
      {rejectAppModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 bg-rose-50 rounded-2xl">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Decline Appointment Request?</h3>
                <p className="text-xs text-slate-500">Appointment #{rejectAppModal.id} for {rejectAppModal.patient_name}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                Reason for Rejection (Patient will receive this notice) *
              </label>
              <textarea
                rows={3}
                placeholder="e.g. Doctor is called for emergency surgery / Requested slot unavailable."
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectAppModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Back
              </button>
              <button
                disabled={actionLoading}
                onClick={handleRejectAppointment}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20"
              >
                {actionLoading ? 'Processing...' : 'Confirm Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Rejection Modal for Doctor */}
      {rejectDocModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 bg-rose-50 rounded-2xl">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Reject Doctor Registration?</h3>
                <p className="text-xs text-slate-500">Applicant: Dr. {rejectDocModal.name}</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Reason for Rejection</label>
              <textarea
                rows={3}
                placeholder="e.g. License registration could not be verified with the medical council."
                value={docRejectionReason}
                onChange={(e) => setDocRejectionReason(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setRejectDocModal(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Back
              </button>
              <button
                disabled={actionLoading}
                onClick={handleRejectDoctor}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/20"
              >
                {actionLoading ? 'Processing...' : 'Confirm Doctor Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Specialization Modal */}
      {newSpecModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleAddSpecialization} className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95">
            <h3 className="text-base font-bold text-slate-900">Add Clinical Specialization</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Specialty Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Ophthalmology / Oncology"
                value={newSpecForm.name}
                onChange={(e) => setNewSpecForm({ ...newSpecForm, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Description</label>
              <textarea
                rows={2}
                placeholder="Brief clinical description..."
                value={newSpecForm.description}
                onChange={(e) => setNewSpecForm({ ...newSpecForm, description: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setNewSpecModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={actionLoading}
                className="px-5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md shadow-cyan-600/20"
              >
                {actionLoading ? 'Saving...' : 'Add Specialization'}
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
