# 🩺 DocPulse — Online Doctor Appointment & Healthcare Management System

An end-to-end, enterprise-grade Online Doctor Appointment and Healthcare Management web application featuring a role-based clinical workflow with **Patients**, **Verified Doctors**, and **Hospital Administrators**.

---

## 🌟 Key Features

### 👨‍⚕️ 1. Doctor Directory & Public Portal
- **Specialty Directory**: Filter practitioners by Cardiology, Dermatology, Neurology, Dentistry, Orthopedics, and Pediatrics.
- **Search & Filters**: Real-time filtering by doctor name, medical qualification, clinic location, experience years, and maximum consultation fees.
- **Doctor Profiles**: Comprehensive credentials display, verified medical registration numbers, clinical bio, consultation fees, and weekly OPD schedules.

### 📅 2. Dynamic Zero-Conflict Slot Booking Engine
- Calculates available 30-minute time slots in real time based on the doctor's weekly OPD availability.
- Prevents double-booking conflicts across simultaneous patient requests.
- Submits consultation requests with medical reason and symptoms for administrative verification.

### 🛡️ 3. Master Administrator Control Center
- **Appointment Approval Queue**: Review, confirm, or reject patient booking requests with administrative notes.
- **Doctor Credential Verification**: Verify and activate new doctor onboarding applications before they appear in public search.
- **Real-Time KPI Metrics**: Live statistics for total patients, doctors, pending/confirmed/completed appointments, and specialty demand breakdown.
- **Audit Logging**: Comprehensive activity logs tracking every administrative decision.

### 🩺 4. Doctor Clinical Portal
- **Schedule Management**: Configure customized weekly OPD availability hours and slot durations (Monday to Sunday).
- **Appointment Queue**: Filter today's consultations, upcoming scheduled visits, and patient medical histories.
- **Consultation Completion**: Record clinical notes and mark appointments as completed upon consultation.
- **Profile Customization**: Update qualifications, clinic address, bio, and consultation fees.

### 🏥 5. Patient Portal & Notification System
- **Booking Management**: Track real-time status of all consultations (`Pending Approval`, `Confirmed`, `Completed`, `Cancelled`).
- **Interactive Notifications**: Live notification drawer with badge counts alerting patients upon admin confirmation or cancellation.
- **Demographic Record**: Emergency contact, blood group, and medical profile tracking.

### ⚡ 6. One-Click Interactive Demo Switcher
- Instant session switching between **Admin**, **Doctors** (Cardiologist, Dentist), and **Patients** without manual credentials entry.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, TailwindCSS, Lucide React Icons |
| **Backend API** | Node.js, Express.js, CORS |
| **Database** | SQLite3 (with automated schema verification & initial seed dataset) |
| **Authentication** | JSON Web Tokens (JWT), bcrypt.js password hashing |
| **State & Networking**| React Context API, Fetch API |

---

## 📁 Project Architecture

```
d_d/
├── client/                     # Vite + React Frontend Application
│   ├── src/
│   │   ├── components/         # Navbar, Footer, BookingModal, AuthModal, DemoBar, NotificationDrawer, etc.
│   │   ├── context/            # AuthContext & real-time notification polling
│   │   ├── pages/              # HomePage, DoctorsDirectoryPage, DoctorDetailsPage, SpecializationsPage, AboutContactPage
│   │   │   ├── admin/          # AdminDashboard (Approvals, KPIs, Doctor verification)
│   │   │   ├── doctor/         # DoctorDashboard (Consultations, OPD schedule, Profile)
│   │   │   └── patient/        # PatientDashboard (Bookings, upcoming consults)
│   │   ├── utils/              # API request helper & date/time formatters
│   │   ├── App.jsx             # Main Router & view dispatcher
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Tailwind design tokens & glassmorphism styling
│   ├── package.json
│   └── vite.config.js
│
├── server/                     # Node.js + Express API Server
│   ├── database.js             # SQLite3 schema initialization & data seeder
│   ├── middleware/             # JWT auth & role-based access control (requireAuth, requireRole)
│   ├── routes/                 # Express API route handlers
│   │   ├── admin.js            # Admin metrics, doctor & appointment approval queues
│   │   ├── appointments.js     # Booking engine, status transitions, doctor completion
│   │   ├── auth.js             # Registration, login, demo quick-switch, profile updates
│   │   ├── doctors.js          # Public directory, slot computation engine, availability API
│   │   ├── notifications.js    # In-app notifications & read tracking
│   │   └── specializations.js  # Medical specialty CRUD
│   ├── server.js               # Express app bootstrap & HTTP server entry
│   ├── test_e2e.js             # Automated 11-step end-to-end clinical workflow test suite
│   └── package.json
│
├── database/
│   └── doctor_appointment.sql  # SQL DDL & DML reference script
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` (v9 or higher)

### 1. Start the Backend Server
```bash
cd server
npm install
npm run dev
```
*The server will initialize the SQLite database schema, seed initial doctors and credentials, and listen on `http://localhost:5000`.*

### 2. Start the Frontend Client
```bash
cd client
npm install
npm run dev
```
*The Vite development server will launch at `http://localhost:5173`.*

---

## 🔑 Demo Login Accounts

Use the **Interactive Demo Switcher** bar at the top of the app for 1-click access, or log in with these credentials:

| Role | Name | Email | Password |
| :--- | :--- | :--- | :--- |
| **Admin** | Dr. Arthur Harrison | `admin@medicare.com` | `Admin@123` |
| **Doctor (Cardiology)** | Dr. Raj Kumar | `raj.kumar@medicare.com` | `Doctor@123` |
| **Doctor (Dentistry)** | Dr. Sarah Jenkins | `sarah.jenkins@medicare.com` | `Doctor@123` |
| **Patient 1** | Rahul Sharma | `rahul@example.com` | `Patient@123` |
| **Patient 2** | Priya Nair | `priya@example.com` | `Patient@123` |

---

## 🧪 Running Automated End-to-End Tests

To execute the automated 11-step clinical and administrative test suite:
```bash
cd server
node test_e2e.js
```
The test suite validates:
1. API Health Check
2. Doctor directory listing & specialty querying
3. Patient authentication & session generation
4. Dynamic slot generation for OPD schedules
5. Appointment booking with `PENDING` initial status
6. Administrator approval workflow & status promotion to `CONFIRMED`
7. Doctor consultation completion & clinical note persistence
8. Notification dispatching across user accounts
9. Doctor onboarding application submission
10. Admin pending queue discovery
11. Admin medical license verification and doctor activation

---

## 📄 License
This project is open source and available under the MIT License.
