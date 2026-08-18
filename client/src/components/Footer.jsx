import React from 'react';
import { Activity, PhoneCall, Mail, MapPin, ShieldCheck, Heart, Clock } from 'lucide-react';

export default function Footer({ setView }) {
  return (
    <footer className="bg-slate-950 text-slate-400 text-xs border-t border-slate-900 mt-20">
      {/* Top Banner */}
      <div className="border-b border-slate-900/80 bg-gradient-to-r from-slate-950 via-cyan-950/40 to-slate-950 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
              <PhoneCall className="w-5 h-5" />
            </div>
            <div>
              <p className="text-white font-bold text-sm">24/7 Medical Emergency Support Hotline</p>
              <p className="text-slate-400 text-xs">Call our helpline for emergency doctor dispatch or ambulance care</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="tel:1800123456"
              className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl font-bold shadow-lg shadow-cyan-900/30 transition text-xs flex items-center gap-2"
            >
              <PhoneCall className="w-4 h-4" />
              <span>1800-DOC-CARE (1800-362-2273)</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Col 1 */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-cyan-600 flex items-center justify-center text-white font-bold shadow-xs">
              <Activity className="w-4 h-4" />
            </div>
            <span className="text-base font-extrabold text-white">Doc<span className="text-cyan-400">Pulse</span></span>
          </div>
          <p className="text-slate-400 leading-relaxed">
            The next-generation online doctor appointment and healthcare management ecosystem connecting verified clinical specialists with patients nationwide.
          </p>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold pt-1">
            <ShieldCheck className="w-4 h-4" />
            <span>ISO 27001 & HIPAA Compliant</span>
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Quick Navigation</h4>
          <ul className="space-y-2">
            <li>
              <button onClick={() => setView('home')} className="hover:text-cyan-400 transition">
                Home Portal
              </button>
            </li>
            <li>
              <button onClick={() => setView('doctors')} className="hover:text-cyan-400 transition">
                Find Specialist Doctors
              </button>
            </li>
            <li>
              <button onClick={() => setView('specializations')} className="hover:text-cyan-400 transition">
                Medical Specialties
              </button>
            </li>
            <li>
              <button onClick={() => setView('about')} className="hover:text-cyan-400 transition">
                About Hospital Network
              </button>
            </li>
            <li>
              <button onClick={() => setView('contact')} className="hover:text-cyan-400 transition">
                Contact & Support
              </button>
            </li>
          </ul>
        </div>

        {/* Col 3: Specialties */}
        <div>
          <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Clinical Specialties</h4>
          <ul className="space-y-2">
            <li><button onClick={() => setView('doctors')} className="hover:text-cyan-400">Cardiology & Heart Care</button></li>
            <li><button onClick={() => setView('doctors')} className="hover:text-cyan-400">Dermatology & Skin Center</button></li>
            <li><button onClick={() => setView('doctors')} className="hover:text-cyan-400">Neurology & Spine Health</button></li>
            <li><button onClick={() => setView('doctors')} className="hover:text-cyan-400">Dentistry & Orthodontics</button></li>
            <li><button onClick={() => setView('doctors')} className="hover:text-cyan-400">Orthopedic & Sports Medicine</button></li>
            <li><button onClick={() => setView('doctors')} className="hover:text-cyan-400">Pediatrics & Neonatal Care</button></li>
          </ul>
        </div>

        {/* Col 4: Contact info */}
        <div>
          <h4 className="text-white font-bold text-xs uppercase tracking-wider mb-3">Health Center HQ</h4>
          <ul className="space-y-2.5">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>MediConnect Central Tower, Healthcare City, Cyberabad, India</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>care@docpulse-health.org</span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>OPD Consultation: Mon - Sat: 8:00 AM - 8:00 PM</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-900 py-6 text-center text-slate-500">
        <p className="flex items-center justify-center gap-1">
          © {new Date().getFullYear()} DocPulse Online Doctor Appointment System. Crafted for clinical excellence and patient well-being.
        </p>
      </div>
    </footer>
  );
}
