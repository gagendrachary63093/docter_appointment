const express = require('express');
const router = express.Router();
const { dbAsync } = require('../database');
const { requireAuth, requireRole } = require('../middleware/auth');

// Book Appointment (Patient)
router.post('/book', requireAuth, requireRole('patient'), async (req, res) => {
  try {
    const { doctor_id, appointment_date, appointment_time, reason, symptoms } = req.body;

    if (!doctor_id || !appointment_date || !appointment_time || !reason) {
      return res.status(400).json({ error: 'Doctor, date, time slot, and reason for consultation are required.' });
    }

    // Validate date is not in past
    const today = new Date().toISOString().split('T')[0];
    if (appointment_date < today) {
      return res.status(400).json({ error: 'Appointment date cannot be in the past.' });
    }

    // Check doctor is approved
    const doctor = await dbAsync.get(
      'SELECT d.*, u.name as doctor_name, u.id as doctor_user_id FROM doctors d JOIN users u ON d.user_id = u.id WHERE d.id = ?',
      [doctor_id]
    );

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }

    if (doctor.approval_status !== 'approved') {
      return res.status(400).json({ error: 'Selected doctor is currently not accepting new appointments.' });
    }

    // Fetch patient record
    let patient = await dbAsync.get('SELECT * FROM patients WHERE user_id = ?', [req.user.id]);
    if (!patient) {
      // Auto-create patient record if missing
      const pRes = await dbAsync.run('INSERT INTO patients (user_id) VALUES (?)', [req.user.id]);
      patient = { id: pRes.lastID };
    }

    // Check for double booking conflict
    const conflict = await dbAsync.get(
      `SELECT id FROM appointments
       WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ? AND status IN ('pending', 'confirmed')`,
      [doctor_id, appointment_date, appointment_time]
    );

    if (conflict) {
      return res.status(409).json({ error: 'This time slot was just booked by another patient. Please choose another slot.' });
    }

    // Insert appointment as PENDING
    const result = await dbAsync.run(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, reason, symptoms, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [patient.id, doctor_id, appointment_date, appointment_time, reason, symptoms || '']
    );

    const appointmentId = result.lastID;

    // Send notifications
    // 1. Patient
    await dbAsync.run(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        req.user.id,
        'Appointment Request Submitted ⏳',
        `Your request with ${doctor.doctor_name} on ${appointment_date} at ${appointment_time} is pending admin approval.`,
        'booking'
      ]
    );

    // 2. Admin
    const admin = await dbAsync.get("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    if (admin) {
      await dbAsync.run(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [
          admin.id,
          'New Appointment Pending Approval 📋',
          `${req.user.name} requested appointment #${appointmentId} with ${doctor.doctor_name} for ${appointment_date}.`,
          'booking'
        ]
      );
    }

    res.status(201).json({
      message: 'Appointment request submitted successfully! It is now pending administrator review.',
      appointmentId,
      status: 'pending'
    });
  } catch (err) {
    console.error('Error booking appointment:', err);
    res.status(500).json({ error: 'Failed to create appointment request.' });
  }
});

// Get Patient Appointments
router.get('/patient', requireAuth, requireRole('patient'), async (req, res) => {
  try {
    const patient = await dbAsync.get('SELECT id FROM patients WHERE user_id = ?', [req.user.id]);
    if (!patient) return res.json([]);

    const { status } = req.query;
    let query = `
      SELECT
        a.*,
        u.name as doctor_name,
        u.phone as doctor_phone,
        u.email as doctor_email,
        d.qualification as doctor_qualification,
        d.clinic_name,
        d.address as clinic_address,
        d.consultation_fee,
        d.profile_image as doctor_image,
        s.name as specialization_name,
        s.icon as specialization_icon
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      JOIN specializations s ON d.specialization_id = s.id
      WHERE a.patient_id = ?
    `;

    const params = [patient.id];

    if (status && status !== 'all') {
      query += ` AND a.status = ?`;
      params.push(status);
    }

    query += ` ORDER BY a.appointment_date DESC, a.appointment_time DESC`;

    const appointments = await dbAsync.all(query, params);
    res.json(appointments);
  } catch (err) {
    console.error('Error fetching patient appointments:', err);
    res.status(500).json({ error: 'Failed to fetch appointments.' });
  }
});

// Get Doctor Appointments
router.get('/doctor', requireAuth, requireRole('doctor'), async (req, res) => {
  try {
    const doctor = await dbAsync.get('SELECT id FROM doctors WHERE user_id = ?', [req.user.id]);
    if (!doctor) return res.json([]);

    const { status, filter } = req.query;
    let query = `
      SELECT
        a.*,
        u.name as patient_name,
        u.email as patient_email,
        u.phone as patient_phone,
        p.date_of_birth,
        p.gender,
        p.blood_group,
        p.emergency_contact
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE a.doctor_id = ?
    `;

    const params = [doctor.id];

    if (status && status !== 'all') {
      query += ` AND a.status = ?`;
      params.push(status);
    }

    if (filter === 'today') {
      const today = new Date().toISOString().split('T')[0];
      query += ` AND a.appointment_date = ?`;
      params.push(today);
    } else if (filter === 'upcoming') {
      const today = new Date().toISOString().split('T')[0];
      query += ` AND a.appointment_date >= ? AND a.status = 'confirmed'`;
      params.push(today);
    }

    query += ` ORDER BY a.appointment_date ASC, a.appointment_time ASC`;

    const appointments = await dbAsync.all(query, params);
    res.json(appointments);
  } catch (err) {
    console.error('Error fetching doctor appointments:', err);
    res.status(500).json({ error: 'Failed to fetch doctor appointments.' });
  }
});

// Get Appointment Details
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const app = await dbAsync.get(`
      SELECT
        a.*,
        doc_u.name as doctor_name,
        doc_u.email as doctor_email,
        doc_u.phone as doctor_phone,
        d.clinic_name,
        d.address as clinic_address,
        d.qualification as doctor_qualification,
        d.consultation_fee,
        d.profile_image as doctor_image,
        s.name as specialization_name,
        pat_u.name as patient_name,
        pat_u.email as patient_email,
        pat_u.phone as patient_phone,
        p.blood_group,
        p.gender,
        p.date_of_birth,
        p.emergency_contact
      FROM appointments a
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users doc_u ON d.user_id = doc_u.id
      JOIN specializations s ON d.specialization_id = s.id
      JOIN patients p ON a.patient_id = p.id
      JOIN users pat_u ON p.user_id = pat_u.id
      WHERE a.id = ?
    `, [req.params.id]);

    if (!app) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    res.json(app);
  } catch (err) {
    console.error('Error getting appointment details:', err);
    res.status(500).json({ error: 'Failed to fetch appointment.' });
  }
});

// Cancel Appointment (Patient or Doctor)
router.put('/:id/cancel', requireAuth, async (req, res) => {
  try {
    const { reason = 'Cancelled by user' } = req.body;

    const appointment = await dbAsync.get(`
      SELECT a.*, p.user_id as patient_user_id, d.user_id as doctor_user_id, doc_u.name as doctor_name, pat_u.name as patient_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users doc_u ON d.user_id = doc_u.id
      JOIN users pat_u ON p.user_id = pat_u.id
      WHERE a.id = ?
    `, [req.params.id]);

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    if (req.user.role === 'patient' && appointment.patient_user_id !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to cancel this appointment.' });
    }

    if (['completed', 'cancelled', 'rejected'].includes(appointment.status)) {
      return res.status(400).json({ error: `Cannot cancel an appointment that is already ${appointment.status}.` });
    }

    await dbAsync.run(
      `UPDATE appointments SET status = 'cancelled', admin_note = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [`Cancelled by ${req.user.role} (${req.user.name}). Reason: ${reason}`, req.params.id]
    );

    // Notify patient
    if (req.user.role !== 'patient') {
      await dbAsync.run(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [appointment.patient_user_id, 'Appointment Cancelled', `Your appointment on ${appointment.appointment_date} has been cancelled.`, 'cancellation']
      );
    }

    // Notify doctor
    if (req.user.role !== 'doctor') {
      await dbAsync.run(
        'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
        [appointment.doctor_user_id, 'Appointment Cancelled', `Appointment #${appointment.id} with ${appointment.patient_name} on ${appointment.appointment_date} was cancelled.`, 'cancellation']
      );
    }

    res.json({ message: 'Appointment cancelled successfully.' });
  } catch (err) {
    console.error('Error cancelling appointment:', err);
    res.status(500).json({ error: 'Failed to cancel appointment.' });
  }
});

// Complete Appointment (Doctor)
router.put('/:id/complete', requireAuth, requireRole('doctor'), async (req, res) => {
  try {
    const { clinical_notes = '' } = req.body;

    const doctor = await dbAsync.get('SELECT id FROM doctors WHERE user_id = ?', [req.user.id]);
    const appointment = await dbAsync.get(`
      SELECT a.*, p.user_id as patient_user_id, u.name as doctor_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      WHERE a.id = ? AND a.doctor_id = ?
    `, [req.params.id, doctor.id]);

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found or not assigned to you.' });
    }

    if (appointment.status !== 'confirmed') {
      return res.status(400).json({ error: 'Only confirmed appointments can be marked as completed.' });
    }

    await dbAsync.run(
      `UPDATE appointments SET status = 'completed', admin_note = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [`Completed consultation. Clinical note: ${clinical_notes}`, req.params.id]
    );

    // Notify patient
    await dbAsync.run(
      'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
      [
        appointment.patient_user_id,
        'Consultation Completed ✅',
        `Your consultation with ${appointment.doctor_name} has been marked completed. Thank you for using MediConnect.`,
        'completed'
      ]
    );

    res.json({ message: 'Consultation marked as completed successfully.' });
  } catch (err) {
    console.error('Error completing appointment:', err);
    res.status(500).json({ error: 'Failed to update consultation.' });
  }
});

module.exports = router;
