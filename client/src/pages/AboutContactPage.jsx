import React, { useState } from 'react';
import { ShieldCheck, Award, HeartHandshake, PhoneCall, Mail, MapPin, Send, CheckCircle2 } from 'lucide-react';

export default function AboutContactPage({ initialTab = 'about' }) {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [formSent, setFormSent] = useState(false);
  const [contactData, setContactData] = useState({ name: '', email: '', subject: '', message: '' });

  const handleContactSubmit = (e) => {
    e.preventDefault();
    setFormSent(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
      
      {/* Tabs */}
      <div className="flex justify-center">
        <div className="bg-slate-100 p-1.5 rounded-2xl inline-flex gap-2 border border-slate-200">
          <button
            onClick={() => setActiveTab('about')}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'about' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            About DocPulse
          </button>
          <button
            onClick={() => setActiveTab('contact')}
            className={`px-6 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'contact' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Contact & Support
          </button>
        </div>
      </div>

      {activeTab === 'about' ? (
        <div className="space-y-12">
          {/* Hero */}
          <div className="bg-gradient-to-r from-slate-900 to-cyan-950 rounded-3xl p-8 sm:p-12 text-white text-center space-y-4 shadow-xl">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Our Clinical Mission</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold max-w-2xl mx-auto">
              Revolutionizing Patient Access to World-Class Healthcare
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              DocPulse eliminates consultation delays and scheduling errors by connecting patients with certified medical specialists through real-time verified slot management.
            </p>
          </div>

          {/* Core Values */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-3">
              <div className="p-3 bg-cyan-50 text-cyan-600 rounded-2xl w-fit">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Rigorous Doctor Verification</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Every doctor is independently verified against medical council registers (MCI/KMC/DMC) before being authorized to accept bookings.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-3">
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl w-fit">
                <Award className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Zero Conflict Slot Engine</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Dynamic slot computation ensures that no slot is double-booked, with immediate administrative and doctor notifications.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-soft space-y-3">
              <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl w-fit">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Patient-Centric Transparency</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Upfront consultation pricing, complete doctor bio disclosures, and live status updates throughout the appointment lifecycle.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* Contact Form */
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Contact Details */}
          <div className="bg-slate-900 text-white p-8 rounded-3xl space-y-6 shadow-xl lg:col-span-1">
            <div>
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Get in Touch</span>
              <h2 className="text-2xl font-extrabold text-white mt-1">Hospital Headquarters</h2>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Have questions or need assistance with doctor scheduling? Our patient support coordinators are available 24/7.
              </p>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-1" />
                <span>DocPulse Central Health Hub, Sector 5, Cyberabad, India - 500081</span>
              </div>
              <div className="flex items-center gap-3">
                <PhoneCall className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>1800-DOC-CARE (+91 40 6677 8899)</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>support@docpulse-health.org</span>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-soft lg:col-span-2">
            {formSent ? (
              <div className="p-8 text-center space-y-3">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">Message Received!</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Thank you for reaching out. A patient care coordinator will contact you at {contactData.email || 'your email'} shortly.
                </p>
                <button
                  onClick={() => {
                    setFormSent(false);
                    setContactData({ name: '', email: '', subject: '', message: '' });
                  }}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <h3 className="text-lg font-bold text-slate-900">Send an Inquiry</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. John Doe"
                      value={contactData.name}
                      onChange={(e) => setContactData({ ...contactData, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. name@example.com"
                      value={contactData.email}
                      onChange={(e) => setContactData({ ...contactData, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Subject</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Booking support / Doctor onboarding"
                    value={contactData.subject}
                    onChange={(e) => setContactData({ ...contactData, subject: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Write your query here..."
                    value={contactData.message}
                    onChange={(e) => setContactData({ ...contactData, message: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Message</span>
                </button>
              </form>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
