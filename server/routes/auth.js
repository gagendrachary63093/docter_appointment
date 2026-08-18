const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { dbAsync } = require('../database');
const { JWT_SECRET, requireAuth } = require('../middleware/auth');

// Register Patient or Doctor
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role = 'patient',
      // Patient fields
      date_of_birth,
      gender,
      address,
      blood_group,
      emergency_contact,
      // Doctor fields
      specialization_id,
      qualification,
      license_number,
      experience_years,
      consultation_fee,
      clinic_name,
      bio,
      profile_image
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const existing = await dbAsync.get('SELECT id FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const userStatus = role === 'doctor' ? 'pending' : 'active';

    const userRes = await dbAsync.run(
      'INSERT INTO users (name, email, phone, password, role, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email.toLowerCase().trim(), phone || '', hashedPassword, role, userStatus]
    );

    const userId = userRes.lastID;

    if (role === 'patient') {
      await dbAsync.run(
        `INSERT INTO patients (user_id, date_of_birth, gender, address, blood_group, emergency_contact)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userId, date_of_birth || null, gender || 'Male', address || '', blood_group || 'O+', emergency_contact || '']
      );

      // Notification for patient
      await dbAsync.run(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [userId, 'Welcome to MediConnect! 👋', 'Your patient profile is active. You can now browse verified doctors and book appointments.', 'general']
      );
    } else if (role === 'doctor') {
      const docRes = await dbAsync.run(
        `INSERT INTO doctors (
          user_id, specialization_id, qualification, license_number, experience_years,
          consultation_fee, clinic_name, address, bio, profile_image, approval_status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          specialization_id || 1,
          qualification || 'MBBS',
          license_number || 'N/A',
          experience_years || 0,
          consultation_fee || 500.0,
          clinic_name || 'General Clinic',
          address || '',
          bio || '',
          profile_image || 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=400&auto=format&fit=crop&q=80',
          'pending'
        ]
      );

      // Seed standard availability template for the doctor
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
      for (const day of days) {
        await dbAsync.run(
          'INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration, status) VALUES (?, ?, ?, ?, ?, 1)',
          [docRes.lastID, day, '09:00', '17:00', 30]
        );
      }

      // Notify admin
      const admin = await dbAsync.get("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
      if (admin) {
        const docDisplayName = name.startsWith('Dr.') ? name : `Dr. ${name}`;
        await dbAsync.run(
          'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
          [admin.id, 'New Doctor Application 🩺', `${docDisplayName} has submitted credentials for verification.`, 'doctor_approval']
        );
      }
    }

    const token = jwt.sign({ id: userId, email, role }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      message: role === 'doctor' ? 'Registration submitted! Awaiting administrator approval.' : 'Registration successful.',
      token,
      user: {
        id: userId,
        name,
        email: email.toLowerCase().trim(),
        role,
        status: userStatus
      }
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ error: 'Failed to create user account. Please try again.' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide both email and password.' });
    }

    const user = await dbAsync.get('SELECT * FROM users WHERE email = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email address or password.' });
    }

    let roleData = null;
    if (user.role === 'patient') {
      roleData = await dbAsync.get('SELECT * FROM patients WHERE user_id = ?', [user.id]);
    } else if (user.role === 'doctor') {
      roleData = await dbAsync.get(`
        SELECT d.*, s.name as specialization_name
        FROM doctors d
        LEFT JOIN specializations s ON d.specialization_id = s.id
        WHERE d.user_id = ?
      `, [user.id]);
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: 'Login successful.',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status
      },
      roleData
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'An error occurred during authentication.' });
  }
});

// Demo Login Quick-Switch
router.post('/demo-login', async (req, res) => {
  try {
    const { role, email } = req.body;
    let user;

    if (email) {
      user = await dbAsync.get('SELECT * FROM users WHERE email = ?', [email]);
    } else if (role) {
      user = await dbAsync.get('SELECT * FROM users WHERE role = ? LIMIT 1', [role]);
    }

    if (!user) {
      return res.status(404).json({ error: 'Demo account not found.' });
    }

    let roleData = null;
    if (user.role === 'patient') {
      roleData = await dbAsync.get('SELECT * FROM patients WHERE user_id = ?', [user.id]);
    } else if (user.role === 'doctor') {
      roleData = await dbAsync.get(`
        SELECT d.*, s.name as specialization_name
        FROM doctors d
        LEFT JOIN specializations s ON d.specialization_id = s.id
        WHERE d.user_id = ?
      `, [user.id]);
    }

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      message: `Switched session to ${user.name} (${user.role}).`,
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status
      },
      roleData
    });
  } catch (err) {
    console.error('Demo login error:', err);
    res.status(500).json({ error: 'Failed to authenticate demo user.' });
  }
});

// Get Current User Profile
router.get('/me', requireAuth, async (req, res) => {
  try {
    let roleData = null;
    if (req.user.role === 'patient') {
      roleData = await dbAsync.get('SELECT * FROM patients WHERE user_id = ?', [req.user.id]);
    } else if (req.user.role === 'doctor') {
      roleData = await dbAsync.get(`
        SELECT d.*, s.name as specialization_name
        FROM doctors d
        LEFT JOIN specializations s ON d.specialization_id = s.id
        WHERE d.user_id = ?
      `, [req.user.id]);
    }

    res.json({
      user: req.user,
      roleData
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ error: 'Could not fetch user profile.' });
  }
});

// Update Profile
router.put('/profile', requireAuth, async (req, res) => {
  try {
    const { name, phone, date_of_birth, gender, address, blood_group, emergency_contact, bio, clinic_name, consultation_fee, qualification } = req.body;

    if (name) {
      await dbAsync.run('UPDATE users SET name = ?, phone = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [name, phone, req.user.id]);
    }

    if (req.user.role === 'patient') {
      await dbAsync.run(
        `UPDATE patients SET date_of_birth = ?, gender = ?, address = ?, blood_group = ?, emergency_contact = ? WHERE user_id = ?`,
        [date_of_birth, gender, address, blood_group, emergency_contact, req.user.id]
      );
    } else if (req.user.role === 'doctor') {
      await dbAsync.run(
        `UPDATE doctors SET bio = ?, clinic_name = ?, consultation_fee = ?, qualification = ?, address = ? WHERE user_id = ?`,
        [bio, clinic_name, consultation_fee, qualification, address, req.user.id]
      );
    }

    res.json({ message: 'Profile updated successfully.' });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

module.exports = router;
