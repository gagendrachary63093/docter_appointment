import React from 'react';
import { Star, MapPin, Calendar, Clock, Award, ArrowRight } from 'lucide-react';

export default function DoctorCard({ doctor, onBookClick }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1">
      <div className="p-6">
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <img
              src={doctor.profile_image || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80'}
              alt={doctor.name}
              className="w-20 h-20 rounded-2xl object-cover border-2 border-cyan-100 shadow-xs group-hover:scale-105 transition duration-300"
            />
            <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-0.5 rounded-full ring-2 ring-white">
              <Award className="w-3.5 h-3.5" />
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="bg-cyan-50 text-cyan-700 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                {doctor.specialization_name}
              </span>
              <div className="flex items-center gap-1 text-amber-500 text-xs font-bold ml-auto">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>4.9</span>
              </div>
            </div>

            <h3 className="text-base font-bold text-slate-900 truncate group-hover:text-cyan-600 transition">
              {doctor.name}
            </h3>
            <p className="text-xs text-slate-500 truncate mb-2">{doctor.qualification}</p>

            <div className="flex items-center gap-3 text-xs text-slate-600">
              <span className="font-medium bg-slate-100 px-2 py-0.5 rounded text-slate-700">
                {doctor.experience_years}+ Yrs Exp
              </span>
              <span className="text-cyan-700 font-bold">
                ₹{doctor.consultation_fee}
                <span className="text-[10px] text-slate-400 font-normal"> / visit</span>
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-500">
          <div className="flex items-center gap-2 truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="truncate font-medium text-slate-700">{doctor.clinic_name}</span>
          </div>
          {doctor.address && (
            <p className="text-[11px] text-slate-400 truncate pl-5">{doctor.address}</p>
          )}
        </div>
      </div>

      <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3">
        <div className="text-[11px] text-emerald-700 flex items-center gap-1.5 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          Next Available: Mon - Fri
        </div>

        <button
          onClick={() => onBookClick(doctor)}
          className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-semibold shadow-xs hover:shadow-md transition-all flex items-center gap-1.5 shrink-0"
        >
          <span>Book Slot</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
