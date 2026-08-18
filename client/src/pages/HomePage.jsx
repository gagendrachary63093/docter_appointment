import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import DoctorCard from '../components/DoctorCard';
import {
  Search,
  Sparkles,
  ShieldCheck,
  Calendar,
  Clock,
  HeartPulse,
  Award,
  Users,
  CheckCircle2,
  ArrowRight,
  Stethoscope,
  Brain,
  Smile,
  Activity,
  Baby
} from 'lucide-react';

export default function HomePage({ setView, setSelectedDoctor, setBookingOpen, setSearchQuery, setSelectedSpec }) {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [localSearch, setLocalSearch] = useState('');
  const [localSpec, setLocalSpec] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadInitial() {
      try {
        const [docs, specs] = await Promise.all([
          apiRequest('/doctors?limit=4'),
          apiRequest('/specializations')
        ]);
        setDoctors(docs || []);
        setSpecializations(specs || []);
      } catch (err) {
        console.error('Failed to load home page data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadInitial();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    if (setSearchQuery) setSearchQuery(localSearch);
    if (setSelectedSpec) setSelectedSpec(localSpec);
    setView('doctors');
  };

  const getSpecIcon = (iconName) => {
    switch (iconName) {
      case 'HeartPulse': return <HeartPulse className="w-6 h-6 text-rose-500" />;
      case 'Brain': return <Brain className="w-6 h-6 text-purple-500" />;
      case 'Smile': return <Smile className="w-6 h-6 text-amber-500" />;
      case 'Baby': return <Baby className="w-6 h-6 text-pink-500" />;
      default: return <Activity className="w-6 h-6 text-cyan-500" />;
    }
  };

  return (
    <div className="space-y-16 sm:space-y-24">
      
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-8 pb-16 md:pt-16 md:pb-24">
        {/* Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-cyan-400/20 to-teal-300/15 rounded-full blur-3xl -z-10 pointer-events-none" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
          
          {/* Trust Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-50 border border-cyan-200/80 text-cyan-700 text-xs font-bold shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-cyan-600" />
            <span>Trusted Healthcare Platform with 100% Verified Doctors</span>
          </div>

          {/* Heading */}
          <div className="max-w-3xl mx-auto space-y-4">
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.15]">
              Find the Right Doctor <br />
              <span className="bg-gradient-to-r from-cyan-600 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
                At the Right Time
              </span>
            </h1>
            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
              Book verified clinic & hospital appointments with certified specialists. Browse schedules, choose time slots, and receive instant appointment tracking.
            </p>
          </div>

          {/* Hero Search Box */}
          <form
            onSubmit={handleHeroSearch}
            className="max-w-4xl mx-auto bg-white p-3 sm:p-4 rounded-3xl shadow-xl border border-slate-200/80 flex flex-col md:flex-row items-center gap-3"
          >
            {/* Search Input */}
            <div className="flex-1 w-full flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-2xl border border-slate-100 focus-within:bg-white focus-within:border-cyan-400 transition">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="Search by doctor name, symptom, or clinic..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="w-full bg-transparent text-xs sm:text-sm text-slate-800 focus:outline-none placeholder:text-slate-400"
              />
            </div>

            {/* Specialty Dropdown */}
            <div className="w-full md:w-64 flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-2xl border border-slate-100 focus-within:bg-white focus-within:border-cyan-400 transition">
              <Stethoscope className="w-5 h-5 text-slate-400 shrink-0" />
              <select
                value={localSpec}
                onChange={(e) => setLocalSpec(e.target.value)}
                className="w-full bg-transparent text-xs sm:text-sm text-slate-800 focus:outline-none capitalize"
              >
                <option value="">All Specializations</option>
                {specializations.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* Find Doctor CTA */}
            <button
              type="submit"
              className="w-full md:w-auto px-7 py-3.5 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-md shadow-cyan-600/20 hover:shadow-lg transition-all flex items-center justify-center gap-2 shrink-0"
            >
              <span>Find Doctors</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Value Highlights */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-6 text-left">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/70 border border-slate-100 shadow-2xs">
              <div className="p-2 rounded-xl bg-cyan-100 text-cyan-700 shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Verified Doctors</p>
                <p className="text-[11px] text-slate-500">MCI/KMC Certified</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/70 border border-slate-100 shadow-2xs">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Easy Slot Booking</p>
                <p className="text-[11px] text-slate-500">Real-time Availability</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/70 border border-slate-100 shadow-2xs">
              <div className="p-2 rounded-xl bg-purple-100 text-purple-700 shrink-0">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">Admin Approved</p>
                <p className="text-[11px] text-slate-500">Zero Double-Booking</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/70 border border-slate-100 shadow-2xs">
              <div className="p-2 rounded-xl bg-blue-100 text-blue-700 shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">24/7 Digital Access</p>
                <p className="text-[11px] text-slate-500">Track Status Live</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR SPECIALIZATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-cyan-600 uppercase tracking-wider">Clinical Care</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Popular Specializations
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Consult with experienced specialists across all major medical departments</p>
          </div>
          <button
            onClick={() => setView('specializations')}
            className="text-xs font-bold text-cyan-600 hover:text-cyan-700 flex items-center gap-1 group"
          >
            <span>View All Specialties</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {specializations.map((spec) => (
            <div
              key={spec.id}
              onClick={() => {
                if (setSelectedSpec) setSelectedSpec(spec.id);
                setView('doctors');
              }}
              className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-soft hover:shadow-card-hover hover:border-cyan-300 transition-all duration-200 cursor-pointer group text-center space-y-3 flex flex-col items-center justify-center"
            >
              <div className="p-3 rounded-2xl bg-slate-50 group-hover:bg-cyan-50 group-hover:scale-110 transition-transform duration-200">
                {getSpecIcon(spec.icon)}
              </div>
              <div>
                <h3 className="font-bold text-xs sm:text-sm text-slate-800 group-hover:text-cyan-600 transition">
                  {spec.name}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {spec.doctor_count || 1} Specialists
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. TOP VERIFIED DOCTORS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-cyan-600 uppercase tracking-wider">Top Rated</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Verified Doctors Available for Consultation
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">Choose your preferred doctor and book an immediate appointment request</p>
          </div>
          <button
            onClick={() => setView('doctors')}
            className="text-xs font-bold text-cyan-600 hover:text-cyan-700 flex items-center gap-1 group"
          >
            <span>Explore All Doctors</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-64 bg-slate-100 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.slice(0, 3).map((doctor) => (
              <DoctorCard
                key={doctor.id}
                doctor={doctor}
                onBookClick={(doc) => {
                  if (setSelectedDoctor) setSelectedDoctor(doc);
                  if (setBookingOpen) setBookingOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </section>

      {/* 4. HOW IT WORKS 4-STEP WORKFLOW */}
      <section className="bg-slate-900 text-white py-16 sm:py-20 rounded-3xl mx-4 sm:mx-6 lg:mx-8 px-6 sm:px-12 relative overflow-hidden shadow-2xl">
        <div className="max-w-4xl mx-auto text-center space-y-4 mb-12">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Seamless Care Journey</span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white">How DocPulse Works</h2>
          <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
            Our end-to-end verified workflow ensures patient safety, zero scheduling clashes, and timely consultation confirmation.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {/* Step 1 */}
          <div className="bg-slate-800/80 border border-slate-700 p-6 rounded-2xl space-y-3 relative group hover:border-cyan-500 transition">
            <div className="w-10 h-10 rounded-xl bg-cyan-600/30 border border-cyan-500/40 text-cyan-400 flex items-center justify-center font-black text-sm">
              01
            </div>
            <h3 className="font-bold text-sm text-white">Search Specialist</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Find top doctors by specialty, qualification, experience, and consultation fees.
            </p>
          </div>

          {/* Step 2 */}
          <div className="bg-slate-800/80 border border-slate-700 p-6 rounded-2xl space-y-3 relative group hover:border-cyan-500 transition">
            <div className="w-10 h-10 rounded-xl bg-teal-600/30 border border-teal-500/40 text-teal-400 flex items-center justify-center font-black text-sm">
              02
            </div>
            <h3 className="font-bold text-sm text-white">Pick Date & Time</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Select your convenient date and pick an available 30-minute slot without queueing.
            </p>
          </div>

          {/* Step 3 */}
          <div className="bg-slate-800/80 border border-slate-700 p-6 rounded-2xl space-y-3 relative group hover:border-purple-500 transition">
            <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-500/40 text-purple-400 flex items-center justify-center font-black text-sm">
              03
            </div>
            <h3 className="font-bold text-sm text-white">Admin Approval</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Hospital administrator validates doctor availability and confirms slot request.
            </p>
          </div>

          {/* Step 4 */}
          <div className="bg-slate-800/80 border border-slate-700 p-6 rounded-2xl space-y-3 relative group hover:border-emerald-500 transition">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/30 border border-emerald-500/40 text-emerald-400 flex items-center justify-center font-black text-sm">
              04
            </div>
            <h3 className="font-bold text-sm text-white">Consultation</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Receive live notification updates and attend consultation at the clinic hassle-free.
            </p>
          </div>
        </div>
      </section>

      {/* 5. METRICS & TESTIMONIALS BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-8 bg-gradient-to-r from-cyan-900 to-slate-900 rounded-3xl text-white shadow-xl text-center">
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-extrabold text-cyan-400">120+</p>
            <p className="text-xs text-slate-300 font-medium">Verified Doctors</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-extrabold text-teal-400">2,850+</p>
            <p className="text-xs text-slate-300 font-medium">Appointments Booked</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-extrabold text-emerald-400">99.4%</p>
            <p className="text-xs text-slate-300 font-medium">Satisfaction Rate</p>
          </div>
          <div className="space-y-1">
            <p className="text-3xl sm:text-4xl font-extrabold text-purple-400">15+</p>
            <p className="text-xs text-slate-300 font-medium">Medical Departments</p>
          </div>
        </div>
      </section>

    </div>
  );
}
