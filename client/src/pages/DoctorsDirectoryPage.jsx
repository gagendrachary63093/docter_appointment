import React, { useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';
import DoctorCard from '../components/DoctorCard';
import { Search, Filter, Stethoscope, SlidersHorizontal, RotateCcw, Award } from 'lucide-react';

export default function DoctorsDirectoryPage({
  setSelectedDoctor,
  setBookingOpen,
  initialSearch = '',
  initialSpec = ''
}) {
  const [doctors, setDoctors] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filter states
  const [search, setSearch] = useState(initialSearch);
  const [selectedSpec, setSelectedSpec] = useState(initialSpec);
  const [minExp, setMinExp] = useState('');
  const [maxFee, setMaxFee] = useState('');
  const [sort, setSort] = useState('experience_desc');

  useEffect(() => {
    async function loadSpecs() {
      try {
        const specs = await apiRequest('/specializations');
        setSpecializations(specs || []);
      } catch (err) {
        console.error(err);
      }
    }
    loadSpecs();
  }, []);

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedSpec) params.append('specialization_id', selectedSpec);
      if (minExp) params.append('min_experience', minExp);
      if (maxFee) params.append('max_fee', maxFee);
      if (sort) params.append('sort', sort);

      const data = await apiRequest(`/doctors?${params.toString()}`);
      setDoctors(data || []);
    } catch (err) {
      console.error('Failed to load doctors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDoctors();
    }, 200);
    return () => clearTimeout(timer);
  }, [search, selectedSpec, minExp, maxFee, sort]);

  const handleResetFilters = () => {
    setSearch('');
    setSelectedSpec('');
    setMinExp('');
    setMaxFee('');
    setSort('experience_desc');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-cyan-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Clinical Directory</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">Find & Book Specialist Doctors</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Browse certified doctors by specialty, ratings, experience, and consultation fees.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold bg-white/10 px-4 py-2 rounded-xl backdrop-blur-xs shrink-0 self-start md:self-auto">
          <Award className="w-4 h-4 text-cyan-400" />
          <span>{doctors.length} Verified Doctors Found</span>
        </div>
      </div>

      {/* Main Grid: Sidebar Filters + Doctor Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Filter Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-soft space-y-5 sticky top-28">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-cyan-600" />
                <span className="font-bold text-xs uppercase tracking-wider text-slate-800">Filter Specialists</span>
              </div>
              <button
                onClick={handleResetFilters}
                className="text-xs text-cyan-600 hover:text-cyan-700 font-semibold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            {/* Search */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Search</label>
              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl focus-within:bg-white focus-within:border-cyan-400 transition">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  placeholder="Doctor, clinic, qualification..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent text-xs text-slate-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Specialization */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Specialization</label>
              <select
                value={selectedSpec}
                onChange={(e) => setSelectedSpec(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-cyan-400 transition"
              >
                <option value="">All Specialties</option>
                {specializations.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>

            {/* Experience Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Experience</label>
              <div className="space-y-1.5 text-xs text-slate-600">
                {[
                  { label: 'All Experience', val: '' },
                  { label: '5+ Years Experience', val: '5' },
                  { label: '10+ Years Experience', val: '10' },
                  { label: '15+ Years Experience', val: '15' },
                ].map((exp) => (
                  <label key={exp.val} className="flex items-center gap-2 cursor-pointer hover:text-slate-900">
                    <input
                      type="radio"
                      name="minExp"
                      checked={minExp === exp.val}
                      onChange={() => setMinExp(exp.val)}
                      className="text-cyan-600 focus:ring-cyan-500"
                    />
                    <span>{exp.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Fee Filter */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Max Fee (₹)</label>
              <div className="space-y-1.5 text-xs text-slate-600">
                {[
                  { label: 'Any Fee', val: '' },
                  { label: 'Under ₹500', val: '500' },
                  { label: 'Under ₹750', val: '750' },
                  { label: 'Under ₹1000', val: '1000' },
                ].map((fee) => (
                  <label key={fee.val} className="flex items-center gap-2 cursor-pointer hover:text-slate-900">
                    <input
                      type="radio"
                      name="maxFee"
                      checked={maxFee === fee.val}
                      onChange={() => setMaxFee(fee.val)}
                      className="text-cyan-600 focus:ring-cyan-500"
                    />
                    <span>{fee.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Sort By</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-cyan-400 transition"
              >
                <option value="experience_desc">Most Experienced First</option>
                <option value="fee_asc">Consultation Fee: Low to High</option>
                <option value="fee_desc">Consultation Fee: High to Low</option>
                <option value="name_asc">Doctor Name: A to Z</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Doctor List */}
        <div className="lg:col-span-3">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-72 bg-white rounded-2xl border border-slate-200 animate-pulse" />
              ))}
            </div>
          ) : doctors.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200/80 text-center space-y-4 shadow-soft">
              <Stethoscope className="w-12 h-12 text-slate-300 mx-auto" />
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-800">No doctors match your criteria</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Try adjusting or clearing your search filters to find available clinical specialists.
                </p>
              </div>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-cyan-600 text-white rounded-xl text-xs font-bold shadow-xs hover:bg-cyan-700 transition"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {doctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  onBookClick={(doc) => {
                    setSelectedDoctor(doc);
                    setBookingOpen(true);
                  }}
                />
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
