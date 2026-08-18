const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcryptjs');
const fs = require('fs');

const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const dbPath = isServerless
  ? path.join('/tmp', 'doctor_appointment.db')
  : path.resolve(__dirname, 'doctor_appointment.db');

const db = new sqlite3.Database(dbPath);

// Helper wrapper for async/await SQLite operations
const dbAsync = {
  run: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.run(sql, params, function (err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
      });
    });
  },
  get: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.get(sql, params, (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },
  all: (sql, params = []) => {
    return new Promise((resolve, reject) => {
      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  },
  exec: (sql) => {
    return new Promise((resolve, reject) => {
      db.exec(sql, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });
  }
};

async function initializeDatabase() {
  console.log('Initializing SQLite Database schema...');

  // Enable foreign keys
  await dbAsync.run('PRAGMA foreign_keys = ON;');

  // 1. Users Table
  await dbAsync.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT,
      password TEXT NOT NULL,
      role TEXT CHECK(role IN ('admin', 'doctor', 'patient')) NOT NULL,
      status TEXT CHECK(status IN ('active', 'inactive', 'pending')) DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // 2. Specializations Table
  await dbAsync.exec(`
    CREATE TABLE IF NOT EXISTS specializations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT DEFAULT 'HeartPulse',
      description TEXT,
      status INTEGER DEFAULT 1
    );
  `);

  // 3. Patients Table
  await dbAsync.exec(`
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      date_of_birth DATE,
      gender TEXT CHECK(gender IN ('Male', 'Female', 'Other')),
      address TEXT,
      blood_group TEXT,
      emergency_contact TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );
  `);

  // 4. Doctors Table
  await dbAsync.exec(`
    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE NOT NULL,
      specialization_id INTEGER NOT NULL,
      qualification TEXT NOT NULL,
      license_number TEXT NOT NULL,
      experience_years INTEGER NOT NULL DEFAULT 0,
      consultation_fee REAL NOT NULL DEFAULT 500.00,
      clinic_name TEXT NOT NULL,
      address TEXT,
      bio TEXT,
      profile_image TEXT,
      approval_status TEXT CHECK(approval_status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (specialization_id) REFERENCES specializations (id) ON DELETE RESTRICT
    );
  `);

  // 5. Doctor Availability Table
  await dbAsync.exec(`
    CREATE TABLE IF NOT EXISTS doctor_availability (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      doctor_id INTEGER NOT NULL,
      day_of_week TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      slot_duration INTEGER DEFAULT 30,
      status INTEGER DEFAULT 1,
      FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE
    );
  `);

  // 6. Appointments Table
  await dbAsync.exec(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      patient_id INTEGER NOT NULL,
      doctor_id INTEGER NOT NULL,
      appointment_date DATE NOT NULL,
      appointment_time TEXT NOT NULL,
      reason TEXT NOT NULL,
      symptoms TEXT,
      status TEXT CHECK(status IN ('pending', 'confirmed', 'rejected', 'cancelled', 'completed')) DEFAULT 'pending',
      admin_note TEXT,
      rejection_reason TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients (id) ON DELETE CASCADE,
      FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE CASCADE
    );
  `);

  // 7. Notifications Table
  await dbAsync.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'general',
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    );
  `);

  // 8. Admin Actions Table
  await dbAsync.exec(`
    CREATE TABLE IF NOT EXISTS admin_actions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      admin_id INTEGER NOT NULL,
      action TEXT NOT NULL,
      appointment_id INTEGER,
      doctor_id INTEGER,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (admin_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (appointment_id) REFERENCES appointments (id) ON DELETE SET NULL,
      FOREIGN KEY (doctor_id) REFERENCES doctors (id) ON DELETE SET NULL
    );
  `);

  console.log('Database tables verified successfully.');
  await seedData();
}

async function seedData() {
  const existingUsers = await dbAsync.get('SELECT COUNT(*) as count FROM users');
  if (existingUsers.count > 0) {
    console.log('Database already has records. Skipping initial seeding.');
    return;
  }

  console.log('Seeding initial data...');
  const salt = await bcrypt.genSalt(10);
  const adminPass = await bcrypt.hash('Admin@123', salt);
  const doctorPass = await bcrypt.hash('Doctor@123', salt);
  const patientPass = await bcrypt.hash('Patient@123', salt);

  // 1. Specializations
  const specializations = [
    { name: 'Cardiology', icon: 'HeartPulse', description: 'Comprehensive heart, valve & cardiovascular disorder diagnostics and treatment.' },
    { name: 'Dermatology', icon: 'Sparkles', description: 'Advanced skin treatments, acne care, eczema, and cosmetic dermatology.' },
    { name: 'Neurology', icon: 'Brain', description: 'Specialized diagnosis for brain, spinal cord, and nervous system disorders.' },
    { name: 'Dentistry', icon: 'Smile', description: 'Preventative, restorative dental care, root canals, and orthodontic alignment.' },
    { name: 'Orthopedics', icon: 'Activity', description: 'Bone, joint replacements, sports injuries, and arthritis management.' },
    { name: 'Pediatrics', icon: 'Baby', description: 'Newborn, infant, and adolescent health care, immunizations, and growth tracking.' }
  ];

  for (const s of specializations) {
    await dbAsync.run(
      'INSERT INTO specializations (name, icon, description, status) VALUES (?, ?, ?, 1)',
      [s.name, s.icon, s.description]
    );
  }

  // 2. Admin User
  const adminRes = await dbAsync.run(
    'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
    ['Dr. Arthur Harrison (Admin)', 'admin@medicare.com', '+91 99000 11223', adminPass, 'admin', 'active']
  );

  // 3. Doctors
  const doctorsData = [
    {
      name: 'Dr. Raj Kumar',
      email: 'raj.kumar@medicare.com',
      phone: '+91 98450 12345',
      specialization_id: 1, // Cardiology
      qualification: 'MBBS, MD - Cardiology, DM - AIIMS New Delhi',
      license_number: 'MCI-CARD-2011-8841',
      experience_years: 15,
      consultation_fee: 700.00,
      clinic_name: 'Apollo Heart Institute',
      address: 'Plot 45, Jubilee Hills, Hyderabad',
      bio: 'Senior Interventional Cardiologist with 15+ years experience in preventive cardiology, coronary angioplasty, hypertension, and heart failure management.',
      profile_image: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=400&auto=format&fit=crop&q=80',
      approval_status: 'approved'
    },
    {
      name: 'Dr. Anita Sharma',
      email: 'anita.sharma@medicare.com',
      phone: '+91 98765 43210',
      specialization_id: 2, // Dermatology
      qualification: 'MBBS, MD - Dermatology & Venereology',
      license_number: 'KMC-DERM-2015-4029',
      experience_years: 9,
      consultation_fee: 550.00,
      clinic_name: 'Glow Skin & Laser Center',
      address: '100 Feet Road, Indiranagar, Bengaluru',
      bio: 'Renowned clinical dermatologist specializing in psoriasis, chronic eczema, laser skin resurfacing, and hair restoration therapies.',
      profile_image: 'https://images.unsplash.com/photo-1594824813589-3221a719c836?w=400&auto=format&fit=crop&q=80',
      approval_status: 'approved'
    },
    {
      name: 'Dr. Vikram Mehra',
      email: 'vikram.mehra@medicare.com',
      phone: '+91 98112 34567',
      specialization_id: 3, // Neurology
      qualification: 'MBBS, MD, DM - Neurology (NIMHANS)',
      license_number: 'DMC-NEUR-2008-1922',
      experience_years: 18,
      consultation_fee: 950.00,
      clinic_name: 'NeuroCare Brain & Spine Clinic',
      address: 'South Extension Part II, New Delhi',
      bio: 'Chief Consultant Neurologist with extensive expertise in stroke management, epilepsy, migraine syndromes, and Parkinson’s disease therapy.',
      profile_image: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&auto=format&fit=crop&q=80',
      approval_status: 'approved'
    },
    {
      name: 'Dr. Sarah Jenkins',
      email: 'sarah.jenkins@medicare.com',
      phone: '+91 98220 98765',
      specialization_id: 4, // Dentistry
      qualification: 'BDS, MDS - Orthodontics & Dentofacial Orthopedics',
      license_number: 'MMC-DENT-2016-5512',
      experience_years: 8,
      consultation_fee: 450.00,
      clinic_name: 'SmileCraft Dental Studio',
      address: 'Linking Road, Bandra West, Mumbai',
      bio: 'Certified Orthodontist with over 1,200 successful smile makeovers, clear aligners, pain-free root canals, and cosmetic dental restorations.',
      profile_image: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&auto=format&fit=crop&q=80',
      approval_status: 'approved'
    },
    {
      name: 'Dr. Priya Nair',
      email: 'priya.nair@medicare.com',
      phone: '+91 94440 55667',
      specialization_id: 6, // Pediatrics
      qualification: 'MBBS, DCH, MD - Pediatrics (MMC)',
      license_number: 'TNC-PEDI-2012-7731',
      experience_years: 12,
      consultation_fee: 600.00,
      clinic_name: 'LittleStars Child Health Clinic',
      address: 'Anna Nagar West, Chennai',
      bio: 'Compassionate pediatrician focusing on developmental milestones, adolescent nutrition, newborn critical care, and comprehensive pediatric vaccines.',
      profile_image: 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?w=400&auto=format&fit=crop&q=80',
      approval_status: 'approved'
    },
    {
      name: 'Dr. Rohan Joshi',
      email: 'rohan.joshi@medicare.com',
      phone: '+91 97654 32109',
      specialization_id: 5, // Orthopedics
      qualification: 'MBBS, MS - Orthopedics, Fellowship in Joint Replacement',
      license_number: 'MMC-ORTH-2018-9104',
      experience_years: 6,
      consultation_fee: 650.00,
      clinic_name: 'Apex Ortho & Sports Injury Care',
      address: 'FC Road, Shivaji Nagar, Pune',
      bio: 'Orthopedic specialist in minimally invasive arthroscopy, sports trauma, knee ligament reconstructions, and degenerative joint pain.',
      profile_image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&auto=format&fit=crop&q=80',
      approval_status: 'pending' // For testing admin approval flow!
    }
  ];

  const doctorIds = [];
  for (const doc of doctorsData) {
    const userRes = await dbAsync.run(
      'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [doc.name, doc.email, doc.phone, doctorPass, 'doctor', doc.approval_status === 'approved' ? 'active' : 'pending']
    );

    const docRes = await dbAsync.run(
      `INSERT INTO doctors (
        user_id, specialization_id, qualification, license_number, experience_years,
        consultation_fee, clinic_name, address, bio, profile_image, approval_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userRes.lastID, doc.specialization_id, doc.qualification, doc.license_number,
        doc.experience_years, doc.consultation_fee, doc.clinic_name, doc.address,
        doc.bio, doc.profile_image, doc.approval_status
      ]
    );

    doctorIds.push({ docId: docRes.lastID, userId: userRes.lastID, name: doc.name, status: doc.approval_status });

    // Seed default availability for approved doctors (Mon-Fri 09:00-13:00, 16:00-20:00, Sat 09:00-13:00)
    if (doc.approval_status === 'approved') {
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
      for (const day of days) {
        await dbAsync.run(
          'INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration, status) VALUES (?, ?, ?, ?, ?, 1)',
          [docRes.lastID, day, '09:00', '13:00', 30]
        );
        await dbAsync.run(
          'INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration, status) VALUES (?, ?, ?, ?, ?, 1)',
          [docRes.lastID, day, '16:00', '20:00', 30]
        );
      }
      await dbAsync.run(
        'INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration, status) VALUES (?, ?, ?, ?, ?, 1)',
        [docRes.lastID, 'Saturday', '09:00', '14:00', 30]
      );
    }
  }

  // 4. Patients
  const patientsData = [
    {
      name: 'Rahul Sharma',
      email: 'rahul@example.com',
      phone: '+91 98765 00001',
      dob: '1995-05-14',
      gender: 'Male',
      address: 'Flat 402, Green Meadows, Banjara Hills, Hyderabad',
      blood_group: 'O+',
      emergency_contact: '+91 98765 00009'
    },
    {
      name: 'Priya Patel',
      email: 'priya@example.com',
      phone: '+91 98123 00002',
      dob: '1990-11-22',
      gender: 'Female',
      address: 'B-12, Palm Residency, Koramangala, Bengaluru',
      blood_group: 'B+',
      emergency_contact: '+91 98123 00008'
    },
    {
      name: 'Amit Verma',
      email: 'amit@example.com',
      phone: '+91 98987 00003',
      dob: '1982-03-08',
      gender: 'Male',
      address: '45, Silver Oak Enclave, Saket, New Delhi',
      blood_group: 'A+',
      emergency_contact: '+91 98987 00007'
    }
  ];

  const patientIds = [];
  for (const p of patientsData) {
    const userRes = await dbAsync.run(
      'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [p.name, p.email, p.phone, patientPass, 'patient', 'active']
    );

    const patRes = await dbAsync.run(
      'INSERT INTO patients (user_id, date_of_birth, gender, address, blood_group, emergency_contact) VALUES (?, ?, ?, ?, ?, ?)',
      [userRes.lastID, p.dob, p.gender, p.address, p.blood_group, p.emergency_contact]
    );

    patientIds.push({ patId: patRes.lastID, userId: userRes.lastID, name: p.name });
  }

  // 5. Sample Appointments across statuses
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const dayAfter = new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0];
  const nextWeek = new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0];
  const pastDate = new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0];

  const sampleAppointments = [
    {
      patient_id: patientIds[0].patId, // Rahul
      doctor_id: doctorIds[0].docId,   // Dr. Raj Kumar (Cardio)
      date: tomorrow,
      time: '10:30',
      reason: 'Routine cardiac health assessment & blood pressure checkup.',
      symptoms: 'Mild chest tightness after climbing stairs, occasional palpitation.',
      status: 'confirmed',
      admin_note: 'Verified previous ECG records. Approved slot with Dr. Raj Kumar.'
    },
    {
      patient_id: patientIds[1].patId, // Priya
      doctor_id: doctorIds[1].docId,   // Dr. Anita Sharma (Derm)
      date: dayAfter,
      time: '11:00',
      reason: 'Severe dry skin breakout and allergic rash consultation.',
      symptoms: 'Redness and itching along arms and neck over the last 4 days.',
      status: 'pending',
      admin_note: null
    },
    {
      patient_id: patientIds[2].patId, // Amit
      doctor_id: doctorIds[2].docId,   // Dr. Vikram Mehra (Neuro)
      date: nextWeek,
      time: '16:30',
      reason: 'Chronic migraine headaches occurring twice weekly.',
      symptoms: 'Throbbing temple pain, light sensitivity, and nausea.',
      status: 'pending',
      admin_note: null
    },
    {
      patient_id: patientIds[0].patId, // Rahul
      doctor_id: doctorIds[3].docId,   // Dr. Sarah Jenkins (Dentist)
      date: pastDate,
      time: '09:30',
      reason: 'Semi-annual dental cleaning and wisdom tooth inspection.',
      symptoms: 'Occasional lower jaw discomfort while chewing.',
      status: 'completed',
      admin_note: 'Completed successfully. Prescription issued.'
    },
    {
      patient_id: patientIds[1].patId, // Priya
      doctor_id: doctorIds[0].docId,   // Dr. Raj Kumar
      date: pastDate,
      time: '12:00',
      reason: 'General wellness check',
      symptoms: 'None',
      status: 'cancelled',
      admin_note: 'Patient cancelled due to unexpected travel schedule.'
    }
  ];

  for (const app of sampleAppointments) {
    const appRes = await dbAsync.run(
      `INSERT INTO appointments (
        patient_id, doctor_id, appointment_date, appointment_time, reason, symptoms, status, admin_note
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [app.patient_id, app.doctor_id, app.date, app.time, app.reason, app.symptoms, app.status, app.admin_note]
    );

    // Add audit log for admin
    if (app.status === 'confirmed') {
      await dbAsync.run(
        'INSERT INTO admin_actions (admin_id, action, appointment_id, description) VALUES (?, ?, ?, ?)',
        [adminRes.lastID, 'Approved Appointment', appRes.lastID, `Admin approved appointment #${appRes.lastID} for ${app.date} at ${app.time}`]
      );
    }
  }

  // 6. Notifications
  await dbAsync.run(
    'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
    [
      patientIds[0].userId,
      'Appointment Confirmed! 🩺',
      `Your consultation with Dr. Raj Kumar has been confirmed for ${tomorrow} at 10:30 AM.`,
      'booking'
    ]
  );
  await dbAsync.run(
    'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
    [
      doctorIds[0].userId,
      'New Confirmed Appointment',
      `Rahul Sharma is scheduled for consultation on ${tomorrow} at 10:30 AM.`,
      'booking'
    ]
  );
  await dbAsync.run(
    'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
    [
      adminRes.lastID,
      'Doctor Pending Approval ⚠️',
      'Dr. Rohan Joshi (Orthopedics) registered and is awaiting credentials verification.',
      'doctor_approval'
    ]
  );

  console.log('Sample data seeding completed successfully!');
}

module.exports = {
  db,
  dbAsync,
  initializeDatabase
};
