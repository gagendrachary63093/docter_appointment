import React, { useState, useEffect } from 'react';
import { apiRequest, formatDate, formatTimeSlot } from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Star, MapPin, Calendar, Clock, Award, ShieldCheck, ArrowLeft, Stethoscope, Sparkles } from 'lucide-react';

export default function DoctorDetailsPage({ doctorId, onBack, onBookClick }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDoctor() {
      try {
        const res = await apiRequest(`/doctors/${doctorId}`);
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    if (doctorId) loadDoctor();
  }, [doctorId]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-xs text-slate-400">
        Loading doctor profile...
      </div>
    );
  }

  if (!data?.doctor) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center space-y-4">
        <p className="text-sm font-bold text-slate-700">Doctor details not found.</p>
        <button onClick={onBack} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold">
          Back to Doctors
        </button>
      </div>
    );
  }

  const { doctor, availability } = data;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back button */}
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-cyan-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Doctors Directory</span>
      </button>

      {/* Hero Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 sm:p-8 flex flex-col md:flex-row items-start gap-6">
        <div className="relative shrink-0">
          <img
            src={doctor.profile_image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80'}
            alt={doctor.name}
            className="w-32 h-32 rounded-3xl object-cover border-2 border-cyan-100 shadow-md"
          />
          <span className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1 rounded-full ring-4 ring-white shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </span>
        </div>

        <div className="flex-1 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded-md">
                {doctor.specialization_name}
              </span>
              <h1 className="text-2xl font-extrabold text-slate-900 mt-1">{doctor.name}</h1>
              <p className="text-xs text-slate-500 font-medium">{doctor.qualification}</p>
            </div>

            <button
              onClick={() => onBookClick(doctor)}
              className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white rounded-2xl font-bold text-xs shadow-md shadow-cyan-600/20 transition flex items-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              <span>Book Consultation</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs pt-1 border-t border-slate-100">
            <div className="flex items-center gap-1 font-bold text-amber-500">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>4.9 / 5.0 (180+ Reviews)</span>
            </div>
            <div className="text-slate-600">
              <strong>{doctor.experience_years}+ Years</strong> Clinical Experience
            </div>
            <div className="text-cyan-700 font-bold text-sm">
              ₹{doctor.consultation_fee} <span className="text-xs text-slate-400 font-normal">/ session</span>
            </div>
          </div>

          <div className="text-xs text-slate-600 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span><strong>{doctor.clinic_name}</strong> — {doctor.address}</span>
          </div>
        </div>
      </div>

      {/* Bio & Weekly Hours */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Bio & Details */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900">About Practitioner</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {doctor.bio || 'Dedicated medical practitioner with extensive clinical experience in patient diagnostics, preventative protocols, and advanced specialized treatments.'}
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-3">
            <h2 className="text-base font-bold text-slate-900">Medical Registration & Accreditation</h2>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl">
                <p className="text-[10px] uppercase font-bold text-slate-400">License Number</p>
                <p className="font-mono font-bold text-slate-900 mt-0.5">{doctor.license_number}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-2xl">
                <p className="text-[10px] uppercase font-bold text-slate-400">Total Consultations</p>
                <p className="font-bold text-slate-900 mt-0.5">{doctor.total_patients_treated || 24}+ Patients Treated</p>
              </div>
            </div>
          </div>
        </div>

        {/* Weekly Working Hours Card */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-cyan-600" />
            <h3 className="text-sm font-bold text-slate-900">OPD Consultation Hours</h3>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {availability.length === 0 ? (
              <p className="text-slate-400 py-3 text-xs">Standard working hours: Mon - Fri (09:00 AM - 05:00 PM)</p>
            ) : (
              availability.map((a) => (
                <div key={a.id} className="py-2.5 flex items-center justify-between">
                  <span className="font-semibold text-slate-800">{a.day_of_week}</span>
                  <span className="text-slate-600 font-medium">
                    {formatTimeSlot(a.start_time)} - {formatTimeSlot(a.end_time)}
                  </span>
                </div>
              ))
            )}
          </div>

          <button
            onClick={() => onBookClick(doctor)}
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md transition"
          >
            Select Slot & Book
          </button>
        </div>

      </div>

    </div>
  );
}
