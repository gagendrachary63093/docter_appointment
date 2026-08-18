import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import { HeartPulse, Brain, Smile, Activity, Baby, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export default function SpecializationsPage({ setView, setSelectedSpec }) {
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const data = await apiRequest('/specializations');
        setSpecializations(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const getSpecIcon = (iconName) => {
    switch (iconName) {
      case 'HeartPulse': return <HeartPulse className="w-8 h-8 text-rose-500" />;
      case 'Brain': return <Brain className="w-8 h-8 text-purple-500" />;
      case 'Smile': return <Smile className="w-8 h-8 text-amber-500" />;
      case 'Baby': return <Baby className="w-8 h-8 text-pink-500" />;
      default: return <Activity className="w-8 h-8 text-cyan-500" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Header */}
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="text-xs font-bold text-cyan-600 uppercase tracking-wider">Clinical Departments</span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">Explore Medical Specialties</h1>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
          Select a medical domain to discover certified specialists, compare doctor experience, and book tailored clinical consultations.
        </p>
      </div>

      {/* Grid of Specializations */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} className="h-48 bg-slate-100 rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {specializations.map((spec) => (
            <div
              key={spec.id}
              onClick={() => {
                if (setSelectedSpec) setSelectedSpec(spec.id);
                setView('doctors');
              }}
              className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft hover:shadow-card-hover hover:border-cyan-300 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="p-3.5 rounded-2xl bg-slate-50 group-hover:bg-cyan-50 transition">
                    {getSpecIcon(spec.icon)}
                  </div>
                  <span className="text-xs font-bold bg-cyan-50 text-cyan-700 px-3 py-1 rounded-full">
                    {spec.doctor_count || 1} Doctors
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-cyan-600 transition">
                    {spec.name}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {spec.description || 'Comprehensive clinical consultation, diagnosis, and treatment protocols.'}
                  </p>
                </div>
              </div>

              <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-cyan-600 group-hover:text-cyan-700">
                <span>View Specialist Doctors</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Trust banner */}
      <div className="p-8 rounded-3xl bg-gradient-to-r from-slate-900 to-cyan-950 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-white/10 text-cyan-400 shrink-0">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Need emergency diagnosis or general triage?</h3>
            <p className="text-xs text-slate-400 mt-0.5">Consult with our on-call General Physicians 24 hours a day.</p>
          </div>
        </div>
        <button
          onClick={() => {
            if (setSelectedSpec) setSelectedSpec('');
            setView('doctors');
          }}
          className="px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl text-xs font-bold shadow-lg transition shrink-0"
        >
          Browse All Practitioners
        </button>
      </div>

    </div>
  );
}
