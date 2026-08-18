const express = require('express');
const router = express.Router();
const { dbAsync } = require('../database');
const { requireAuth, requireRole } = require('../middleware/auth');

// Protect all admin endpoints
router.use(requireAuth, requireRole('admin'));

// Admin Dashboard KPI Stats
router.get('/stats', async (req, res) => {
  try {
    const totalPatients = await dbAsync.get('SELECT COUNT(*) as count FROM patients');
    const totalDoctors = await dbAsync.get("SELECT COUNT(*) as count FROM doctors WHERE approval_status = 'approved'");
    const pendingDoctors = await dbAsync.get("SELECT COUNT(*) as count FROM doctors WHERE approval_status = 'pending'");
    const totalAppointments = await dbAsync.get('SELECT COUNT(*) as count FROM appointments');

    const pendingAppointments = await dbAsync.get("SELECT COUNT(*) as count FROM appointments WHERE status = 'pending'");
    const confirmedAppointments = await dbAsync.get("SELECT COUNT(*) as count FROM appointments WHERE status = 'confirmed'");
    const completedAppointments = await dbAsync.get("SELECT COUNT(*) as count FROM appointments WHERE status = 'completed'");
    const cancelledAppointments = await dbAsync.get("SELECT COUNT(*) as count FROM appointments WHERE status = 'cancelled'");
    const rejectedAppointments = await dbAsync.get("SELECT COUNT(*) as count FROM appointments WHERE status = 'rejected'");

    // Specialty breakdown
    const specialtyStats = await dbAsync.all(`
      SELECT s.name, COUNT(a.id) as appointment_count
      FROM specializations s
      LEFT JOIN doctors d ON s.id = d.specialization_id
      LEFT JOIN appointments a ON d.id = a.doctor_id
      GROUP BY s.id
      ORDER BY appointment_count DESC
    `);

    // Recent activity log
    const recentLogs = await dbAsync.all(`
      SELECT aa.*, u.name as admin_name
      FROM admin_actions aa
      JOIN users u ON aa.admin_id = u.id
      ORDER BY aa.created_at DESC
      LIMIT 8
    `);

    res.json({
      metrics: {
        totalPatients: totalPatients.count,
        totalDoctors: totalDoctors.count,
        pendingDoctors: pendingDoctors.count,
        totalAppointments: totalAppointments.count,
        pendingAppointments: pendingAppointments.count,
        confirmedAppointments: confirmedAppointments.count,
        completedAppointments: completedAppointments.count,
        cancelledAppointments: cancelledAppointments.count,
        rejectedAppointments: rejectedAppointments.count
      },
      specialtyStats,
      recentLogs
    });
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    res.status(500).json({ error: 'Failed to compute dashboard metrics.' });
  }
});

// Get Doctors Pending Approval
router.get('/pending-doctors', async (req, res) => {
  try {
    const pendingDoctors = await dbAsync.all(`
      SELECT
        d.*,
        u.name,
        u.email,
        u.phone,
        u.created_at as registration_date,
        s.name as specialization_name
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      JOIN specializations s ON d.specialization_id = s.id
      WHERE d.approval_status = 'pending'
      ORDER BY d.created_at ASC
    `);

    res.json(pendingDoctors);
  } catch (err) {
    console.error('Error fetching pending doctors:', err);
    res.status(500).json({ error: 'Failed to fetch pending doctor applications.' });
  }
});

// Approve Doctor Application
router.put('/doctors/:id/approve', async (req, res) => {
  try {
    const doctor = await dbAsync.get(`
      SELECT d.*, u.name, u.email, u.id as user_id
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      WHERE d.id = ?
    `, [req.params.id]);

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor application not found.' });
    }

    await dbAsync.run("UPDATE doctors SET approval_status = 'approved' WHERE id = ?", [req.params.id]);
    await dbAsync.run("UPDATE users SET status = 'active' WHERE id = ?", [doctor.user_id]);

    // Ensure availability exists
    const availCount = await dbAsync.get('SELECT COUNT(*) as count FROM doctor_availability WHERE doctor_id = ?', [doctor.id]);
    if (availCount.count === 0) {
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
      for (const day of days) {
        await dbAsync.run(
          'INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration, status) VALUES (?, ?, ?, ?, ?, 1)',
          [doctor.id, day, '09:00', '17:00', 30]
        );
      }
    }

    // Send notification to doctor
    await dbAsync.run(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        doctor.user_id,
        'Application Approved! 🎉',
        'Congratulations! Your medical profile has been verified. Patients can now discover and book consultations with you.',
        'doctor_approval'
      ]
    );

    const docDisplayName = doctor.name.startsWith('Dr.') ? doctor.name : `Dr. ${doctor.name}`;

    // Audit log
    await dbAsync.run(
      'INSERT INTO admin_actions (admin_id, action, doctor_id, description) VALUES (?, ?, ?, ?)',
      [req.user.id, 'Approved Doctor Registration', doctor.id, `Admin approved medical license for ${docDisplayName} (${doctor.license_number})`]
    );

    res.json({ message: `${docDisplayName} has been approved and activated.` });
  } catch (err) {
    console.error('Error approving doctor:', err);
    res.status(500).json({ error: 'Failed to approve doctor application.' });
  }
});

// Reject Doctor Application
router.put('/doctors/:id/reject', async (req, res) => {
  try {
    const { reason = 'License credentials could not be verified' } = req.body;

    const doctor = await dbAsync.get(`
      SELECT d.*, u.name, u.email, u.id as user_id
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      WHERE d.id = ?
    `, [req.params.id]);

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }

    await dbAsync.run("UPDATE doctors SET approval_status = 'rejected' WHERE id = ?", [req.params.id]);
    await dbAsync.run("UPDATE users SET status = 'inactive' WHERE id = ?", [doctor.user_id]);

    // Send notification
    await dbAsync.run(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        doctor.user_id,
        'Application Status Update ⚠️',
        `Your doctor registration could not be approved at this time. Reason: ${reason}`,
        'doctor_approval'
      ]
    );

    const docDisplayName = doctor.name.startsWith('Dr.') ? doctor.name : `Dr. ${doctor.name}`;

    // Audit log
    await dbAsync.run(
      'INSERT INTO admin_actions (admin_id, action, doctor_id, description) VALUES (?, ?, ?, ?)',
      [req.user.id, 'Rejected Doctor Registration', doctor.id, `Admin rejected ${docDisplayName}. Reason: ${reason}`]
    );

    res.json({ message: `Doctor application for ${docDisplayName} was rejected.` });
  } catch (err) {
    console.error('Error rejecting doctor:', err);
    res.status(500).json({ error: 'Failed to reject doctor application.' });
  }
});

// Get All Appointments (with filters)
router.get('/appointments', async (req, res) => {
  try {
    const { status, search } = req.query;

    let query = `
      SELECT
        a.*,
        doc_u.name as doctor_name,
        doc_u.email as doctor_email,
        d.clinic_name,
        d.consultation_fee,
        s.name as specialization_name,
        pat_u.name as patient_name,
        pat_u.email as patient_email,
        pat_u.phone as patient_phone,
        p.blood_group,
        p.gender
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users doc_u ON d.user_id = doc_u.id
      JOIN specializations s ON d.specialization_id = s.id
      JOIN patients p ON a.patient_id = p.id
      JOIN users pat_u ON p.user_id = pat_u.id
      WHERE 1=1
    `;

    const params = [];

    if (status && status !== 'all') {
      query += ` AND a.status = ?`;
      params.push(status);
    }

    if (search) {
      query += ` AND (pat_u.name LIKE ? OR doc_u.name LIKE ? OR a.reason LIKE ? OR s.name LIKE ?)`;
      const sParam = `%${search}%`;
      params.push(sParam, sParam, sParam, sParam);
    }

    query += ` ORDER BY a.appointment_date DESC, a.appointment_time DESC`;

    const appointments = await dbAsync.all(query, params);
    res.json(appointments);
  } catch (err) {
    console.error('Error fetching admin appointments:', err);
    res.status(500).json({ error: 'Failed to load appointments.' });
  }
});

// Accept / Approve Patient Appointment Request
router.put('/appointments/:id/approve', async (req, res) => {
  try {
    const { admin_note = 'Appointment confirmed by admin.' } = req.body;

    const appointment = await dbAsync.get(`
      SELECT
        a.*,
        pat_u.name as patient_name,
        pat_u.id as patient_user_id,
        doc_u.name as doctor_name,
        doc_u.id as doctor_user_id
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users pat_u ON p.user_id = pat_u.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users doc_u ON d.user_id = doc_u.id
      WHERE a.id = ?
    `, [req.params.id]);

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    await dbAsync.run(
      `UPDATE appointments SET status = 'confirmed', admin_note = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [admin_note, req.params.id]
    );

    // Notify Patient
    await dbAsync.run(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        appointment.patient_user_id,
        'Appointment Confirmed! 🩺',
        `Your consultation with ${appointment.doctor_name} has been confirmed for ${appointment.appointment_date} at ${appointment.appointment_time}.`,
        'booking'
      ]
    );

    // Notify Doctor
    await dbAsync.run(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        appointment.doctor_user_id,
        'New Scheduled Appointment 🗓️',
        `Patient ${appointment.patient_name} is confirmed for ${appointment.appointment_date} at ${appointment.appointment_time}. Reason: ${appointment.reason}`,
        'booking'
      ]
    );

    // Audit Log
    await dbAsync.run(
      'INSERT INTO admin_actions (admin_id, action, appointment_id, description) VALUES (?, ?, ?, ?)',
      [req.user.id, 'Approved Appointment', appointment.id, `Admin approved appointment #${appointment.id} for ${appointment.patient_name} with ${appointment.doctor_name}`]
    );

    res.json({ message: `Appointment #${appointment.id} has been confirmed.` });
  } catch (err) {
    console.error('Error approving appointment:', err);
    res.status(500).json({ error: 'Failed to approve appointment.' });
  }
});

// Reject Patient Appointment Request
router.put('/appointments/:id/reject', async (req, res) => {
  try {
    const { rejection_reason = 'Doctor is unavailable or slot conflict.' } = req.body;

    const appointment = await dbAsync.get(`
      SELECT
        a.*,
        pat_u.name as patient_name,
        pat_u.id as patient_user_id,
        doc_u.name as doctor_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users pat_u ON p.user_id = pat_u.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users doc_u ON d.user_id = doc_u.id
      WHERE a.id = ?
    `, [req.params.id]);

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    await dbAsync.run(
      `UPDATE appointments SET status = 'rejected', rejection_reason = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [rejection_reason, req.params.id]
    );

    // Notify Patient
    await dbAsync.run(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        appointment.patient_user_id,
        'Appointment Request Declined ❌',
        `Your appointment request with ${appointment.doctor_name} for ${appointment.appointment_date} was declined. Reason: ${rejection_reason}`,
        'booking'
      ]
    );

    // Audit Log
    await dbAsync.run(
      'INSERT INTO admin_actions (admin_id, action, appointment_id, description) VALUES (?, ?, ?, ?)',
      [req.user.id, 'Rejected Appointment', appointment.id, `Admin rejected appointment #${appointment.id}. Reason: ${rejection_reason}`]
    );

    res.json({ message: `Appointment #${appointment.id} was rejected.` });
  } catch (err) {
    console.error('Error rejecting appointment:', err);
    res.status(500).json({ error: 'Failed to reject appointment.' });
  }
});

// Get All Doctors (Admin Management)
router.get('/doctors', async (req, res) => {
  try {
    const doctors = await dbAsync.all(`
      SELECT
        d.*,
        u.name,
        u.email,
        u.phone,
        u.status as user_status,
        u.created_at as registered_at,
        s.name as specialization_name,
        (SELECT COUNT(*) FROM appointments WHERE doctor_id = d.id) as total_appointments,
        (SELECT COUNT(*) FROM appointments WHERE doctor_id = d.id AND status = 'completed') as completed_appointments
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      JOIN specializations s ON d.specialization_id = s.id
      ORDER BY d.created_at DESC
    `);
    res.json(doctors);
  } catch (err) {
    console.error('Error getting all doctors:', err);
    res.status(500).json({ error: 'Failed to fetch doctor roster.' });
  }
});

// Get All Patients (Admin Management)
router.get('/patients', async (req, res) => {
  try {
    const patients = await dbAsync.all(`
      SELECT
        p.*,
        u.name,
        u.email,
        u.phone,
        u.status as user_status,
        u.created_at as registered_at,
        (SELECT COUNT(*) FROM appointments WHERE patient_id = p.id) as total_appointments,
        (SELECT COUNT(*) FROM appointments WHERE patient_id = p.id AND status = 'confirmed') as active_appointments
      FROM patients p
      JOIN users u ON p.user_id = u.id
      ORDER BY p.created_at DESC
    `);
    res.json(patients);
  } catch (err) {
    console.error('Error getting all patients:', err);
    res.status(500).json({ error: 'Failed to fetch patient roster.' });
  }
});

// Get Admin Activity Audit Log
router.get('/activity-logs', async (req, res) => {
  try {
    const logs = await dbAsync.all(`
      SELECT
        aa.*,
        u.name as admin_name,
        u.email as admin_email
      FROM admin_actions aa
      JOIN users u ON aa.admin_id = u.id
      ORDER BY aa.created_at DESC
      LIMIT 100
    `);
    res.json(logs);
  } catch (err) {
    console.error('Error fetching activity logs:', err);
    res.status(500).json({ error: 'Failed to fetch audit activity logs.' });
  }
});

module.exports = router;
