import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import DemoBar from './components/DemoBar';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BookingModal from './components/BookingModal';
import AuthModal from './components/AuthModal';

// Pages
import HomePage from './pages/HomePage';
import DoctorsDirectoryPage from './pages/DoctorsDirectoryPage';
import DoctorDetailsPage from './pages/DoctorDetailsPage';
import SpecializationsPage from './pages/SpecializationsPage';
import AboutContactPage from './pages/AboutContactPage';
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

function MainApp() {
  const { user } = useAuth();
  const [currentView, setCurrentView] = useState('home');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [bookingModalOpen, setBookingOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  // Directory filter handover
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpec, setSelectedSpec] = useState('');

  // Automatically update view on role switch
  useEffect(() => {
    if (!user) return;
    if (user.role === 'admin') {
      setCurrentView('admin-dashboard');
    } else if (user.role === 'doctor') {
      setCurrentView('doctor-dashboard');
    } else if (user.role === 'patient') {
      if (['admin-dashboard', 'doctor-dashboard'].includes(currentView)) {
        setCurrentView('patient-dashboard');
      }
    }
  }, [user]);

  const handleOpenAuth = (mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleBookClick = (doctor) => {
    setSelectedDoctor(doctor);
    setBookingOpen(true);
  };

  const handleViewDoctorDetails = (doctor) => {
    setSelectedDoctor(doctor);
    setCurrentView('doctor-details');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans">
      {/* 1. Top Demo Switcher Toolbar */}
      <DemoBar />

      {/* 2. Global Navbar */}
      <Navbar
        currentView={currentView}
        setView={setCurrentView}
        onOpenAuth={handleOpenAuth}
      />

      {/* 3. Main Routed View */}
      <main className="flex-1">
        {currentView === 'home' && (
          <HomePage
            setView={setCurrentView}
            setSelectedDoctor={setSelectedDoctor}
            setBookingOpen={setBookingOpen}
            setSearchQuery={setSearchQuery}
            setSelectedSpec={setSelectedSpec}
          />
        )}

        {currentView === 'doctors' && (
          <DoctorsDirectoryPage
            setSelectedDoctor={setSelectedDoctor}
            setBookingOpen={setBookingOpen}
            initialSearch={searchQuery}
            initialSpec={selectedSpec}
          />
        )}

        {currentView === 'doctor-details' && selectedDoctor && (
          <DoctorDetailsPage
            doctorId={selectedDoctor.id}
            onBack={() => setCurrentView('doctors')}
            onBookClick={handleBookClick}
          />
        )}

        {currentView === 'specializations' && (
          <SpecializationsPage
            setView={setCurrentView}
            setSelectedSpec={setSelectedSpec}
          />
        )}

        {currentView === 'about' && (
          <AboutContactPage initialTab="about" />
        )}

        {currentView === 'contact' && (
          <AboutContactPage initialTab="contact" />
        )}

        {/* Portals */}
        {currentView === 'patient-dashboard' && (
          <PatientDashboard
            setView={setCurrentView}
            setSelectedDoctor={setSelectedDoctor}
            setBookingOpen={setBookingOpen}
          />
        )}

        {currentView === 'doctor-dashboard' && (
          <DoctorDashboard />
        )}

        {currentView === 'admin-dashboard' && (
          <AdminDashboard />
        )}

        {currentView === 'profile' && (
          <div className="max-w-3xl mx-auto px-4 py-12">
            {user?.role === 'doctor' ? (
              <DoctorDashboard />
            ) : (
              <PatientDashboard
                setView={setCurrentView}
                setSelectedDoctor={setSelectedDoctor}
                setBookingOpen={setBookingOpen}
              />
            )}
          </div>
        )}
      </main>

      {/* 4. Global Footer */}
      <Footer setView={setCurrentView} />

      {/* 5. Booking Modal */}
      {selectedDoctor && (
        <BookingModal
          doctor={selectedDoctor}
          isOpen={bookingModalOpen}
          onClose={() => setBookingOpen(false)}
          onSuccess={() => {
            if (user?.role === 'patient') {
              setCurrentView('patient-dashboard');
            }
          }}
        />
      )}

      {/* 6. Auth Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
