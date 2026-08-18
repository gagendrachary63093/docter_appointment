import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Stethoscope, User, LogOut, Sparkles } from 'lucide-react';

export default function DemoBar() {
  const { user, demoLogin, logout } = useAuth();

  const handleSwitch = async (email, role) => {
    try {
      await demoLogin(email, role);
    } catch (err) {
      console.error('Failed to switch demo role:', err);
    }
  };

  return (
    <div className="bg-slate-900 border-b border-slate-800 text-slate-300 text-xs py-1.5 px-4 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 bg-cyan-950/80 text-cyan-400 border border-cyan-800/80 px-2 py-0.5 rounded-full font-semibold">
            <Sparkles className="w-3 h-3 text-cyan-400" />
            Interactive Demo Mode
          </span>
          <span className="hidden sm:inline text-slate-400">1-Click Role Switcher:</span>
        </div>

        <div className="flex items-center flex-wrap gap-1.5">
          {/* Admin */}
          <button
            onClick={() => handleSwitch('admin@medicare.com', 'admin')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 font-medium transition-all ${
              user?.role === 'admin'
                ? 'bg-purple-600 text-white shadow-sm ring-1 ring-purple-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-purple-300" />
            <span>Admin</span>
          </button>

          {/* Doctor 1 (Approved Cardio) */}
          <button
            onClick={() => handleSwitch('raj.kumar@medicare.com', 'doctor')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 font-medium transition-all ${
              user?.role === 'doctor' && user?.email === 'raj.kumar@medicare.com'
                ? 'bg-cyan-600 text-white shadow-sm ring-1 ring-cyan-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5 text-cyan-300" />
            <span>Dr. Raj (Cardio)</span>
          </button>

          {/* Doctor 2 (Dentist) */}
          <button
            onClick={() => handleSwitch('sarah.jenkins@medicare.com', 'doctor')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 font-medium transition-all ${
              user?.role === 'doctor' && user?.email === 'sarah.jenkins@medicare.com'
                ? 'bg-cyan-600 text-white shadow-sm ring-1 ring-cyan-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <Stethoscope className="w-3.5 h-3.5 text-cyan-300" />
            <span>Dr. Sarah (Dentist)</span>
          </button>

          {/* Patient 1 */}
          <button
            onClick={() => handleSwitch('rahul@example.com', 'patient')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 font-medium transition-all ${
              user?.role === 'patient' && user?.email === 'rahul@example.com'
                ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5 text-emerald-300" />
            <span>Rahul (Patient)</span>
          </button>

          {/* Patient 2 */}
          <button
            onClick={() => handleSwitch('priya@example.com', 'patient')}
            className={`px-2.5 py-1 rounded-md flex items-center gap-1.5 font-medium transition-all ${
              user?.role === 'patient' && user?.email === 'priya@example.com'
                ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-400'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5 text-emerald-300" />
            <span>Priya (Patient)</span>
          </button>

          {user && (
            <button
              onClick={logout}
              title="Log out session"
              className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded transition-all ml-1"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
