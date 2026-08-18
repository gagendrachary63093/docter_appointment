import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import NotificationDrawer from './NotificationDrawer';
import {
  Activity,
  Search,
  Calendar,
  User,
  ShieldCheck,
  Stethoscope,
  Menu,
  X,
  LogOut,
  ChevronDown
} from 'lucide-react';

export default function Navbar({ currentView, setView, onOpenAuth }) {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'doctors', label: 'Find Doctors' },
    { id: 'specializations', label: 'Specialties' },
    { id: 'about', label: 'About & Services' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNav = (id) => {
    setView(id);
    setMobileMenuOpen(false);
    setProfileDropdown(false);
  };

  const getPortalInfo = () => {
    if (!user) return null;
    if (user.role === 'admin') return { id: 'admin-dashboard', label: 'Admin Portal', icon: ShieldCheck, color: 'text-purple-600' };
    if (user.role === 'doctor') return { id: 'doctor-dashboard', label: 'Doctor Portal', icon: Stethoscope, color: 'text-cyan-600' };
    return { id: 'patient-dashboard', label: 'Patient Portal', icon: Calendar, color: 'text-emerald-600' };
  };

  const portal = getPortalInfo();

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-7 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-600 to-teal-500 flex items-center justify-center text-white shadow-md shadow-cyan-500/20 group-hover:scale-105 transition-transform duration-200">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-1">
              Doc<span className="text-cyan-600">Pulse</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-ping inline-block ml-0.5" />
            </span>
            <span className="text-[10px] text-slate-400 font-medium tracking-wide block -mt-1">
              Healthcare & Appointments
            </span>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNav(link.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                currentView === link.id
                  ? 'text-cyan-700 bg-cyan-50'
                  : 'text-slate-600 hover:text-cyan-600 hover:bg-slate-50'
              }`}
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Right Action Icons & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Direct Portal Button */}
          {portal && (
            <button
              onClick={() => handleNav(portal.id)}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition shadow-2xs ${
                currentView.startsWith(user.role)
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <portal.icon className={`w-3.5 h-3.5 ${portal.color}`} />
              <span>{portal.label}</span>
            </button>
          )}

          {/* Notifications Popover */}
          {user && <NotificationDrawer />}

          {/* User Menu or Auth CTAs */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setProfileDropdown(!profileDropdown)}
                className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition focus:outline-none"
              >
                <div className="w-8 h-8 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center shadow-xs">
                  {user.name.charAt(0)}
                </div>
                <div className="hidden lg:block text-left">
                  <p className="text-xs font-bold text-slate-800 leading-tight truncate max-w-[110px]">
                    {user.name}
                  </p>
                  <p className="text-[10px] text-cyan-600 font-semibold uppercase tracking-wider capitalize">
                    {user.role}
                  </p>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
              </button>

              {/* Profile Dropdown */}
              {profileDropdown && (
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 p-2 z-50 animate-in fade-in zoom-in-95">
                  <div className="p-2 border-b border-slate-100 mb-1">
                    <p className="text-xs font-bold text-slate-900">{user.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                  </div>

                  {portal && (
                    <button
                      onClick={() => handleNav(portal.id)}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-cyan-50 hover:text-cyan-700 rounded-xl flex items-center gap-2 transition"
                    >
                      <portal.icon className="w-4 h-4 text-cyan-600" />
                      <span>{portal.label}</span>
                    </button>
                  )}

                  <button
                    onClick={() => handleNav('profile')}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl flex items-center gap-2 transition"
                  >
                    <User className="w-4 h-4 text-slate-500" />
                    <span>My Profile</span>
                  </button>

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    onClick={() => {
                      logout();
                      setProfileDropdown(false);
                      setView('home');
                    }}
                    className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl flex items-center gap-2 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-3 py-2 text-xs font-bold text-slate-700 hover:text-cyan-600 hover:bg-slate-100 rounded-xl transition"
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-3.5 py-2 bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-700 hover:to-teal-700 text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition"
              >
                Register
              </button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNav(link.id)}
              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold ${
                currentView === link.id ? 'bg-cyan-50 text-cyan-700' : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {link.label}
            </button>
          ))}
          {portal && (
            <button
              onClick={() => handleNav(portal.id)}
              className="w-full text-left px-3 py-2 rounded-xl text-xs font-bold bg-slate-900 text-white flex items-center gap-2 mt-2"
            >
              <portal.icon className="w-4 h-4 text-cyan-400" />
              <span>Go to {portal.label}</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
