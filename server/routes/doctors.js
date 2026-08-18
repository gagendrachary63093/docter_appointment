const express = require('express');
const router = express.Router();
const { dbAsync } = require('../database');
const { requireAuth, requireRole } = require('../middleware/auth');

// Get all verified doctors with filters (Public)
router.get('/', async (req, res) => {
  try {
    const {
      search = '',
      specialization_id,
      min_experience,
      max_fee,
      sort = 'experience_desc'
    } = req.query;

    let query = `
      SELECT
        d.*,
        u.name,
        u.email,
        u.phone,
        s.name as specialization_name,
        s.icon as specialization_icon,
        (SELECT COUNT(*) FROM appointments WHERE doctor_id = d.id AND status = 'completed') as completed_consultations
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      JOIN specializations s ON d.specialization_id = s.id
      WHERE d.approval_status = 'approved' AND u.status = 'active'
    `;

    const params = [];

    if (search) {
      query += ` AND (u.name LIKE ? OR d.clinic_name LIKE ? OR d.qualification LIKE ? OR s.name LIKE ?)`;
      const sParam = `%${search}%`;
      params.push(sParam, sParam, sParam, sParam);
    }

    if (specialization_id) {
      query += ` AND d.specialization_id = ?`;
      params.push(specialization_id);
    }

    if (min_experience) {
      query += ` AND d.experience_years >= ?`;
      params.push(Number(min_experience));
    }

    if (max_fee) {
      query += ` AND d.consultation_fee <= ?`;
      params.push(Number(max_fee));
    }

    // Sorting
    if (sort === 'fee_asc') {
      query += ` ORDER BY d.consultation_fee ASC`;
    } else if (sort === 'fee_desc') {
      query += ` ORDER BY d.consultation_fee DESC`;
    } else if (sort === 'experience_desc') {
      query += ` ORDER BY d.experience_years DESC`;
    } else {
      query += ` ORDER BY u.name ASC`;
    }

    const doctors = await dbAsync.all(query, params);
    res.json(doctors);
  } catch (err) {
    console.error('Error fetching doctors:', err);
    res.status(500).json({ error: 'Failed to fetch doctor directory.' });
  }
});

// Get doctor details by ID (Public)
router.get('/:id', async (req, res) => {
  try {
    const doctor = await dbAsync.get(`
      SELECT
        d.*,
        u.name,
        u.email,
        u.phone,
        s.name as specialization_name,
        s.icon as specialization_icon,
        s.description as specialization_description,
        (SELECT COUNT(*) FROM appointments WHERE doctor_id = d.id AND status = 'completed') as total_patients_treated
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      JOIN specializations s ON d.specialization_id = s.id
      WHERE d.id = ?
    `, [req.params.id]);

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found.' });
    }

    // Get weekly availability schedule
    const availability = await dbAsync.all(
      'SELECT * FROM doctor_availability WHERE doctor_id = ? AND status = 1 ORDER BY id ASC',
      [doctor.id]
    );

    res.json({
      doctor,
      availability
    });
  } catch (err) {
    console.error('Error fetching doctor details:', err);
    res.status(500).json({ error: 'Failed to fetch doctor profile.' });
  }
});

// Helper function to format HH:MM
function timeToMinutes(t) {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(m) {
  const hours = Math.floor(m / 60);
  const mins = m % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

// Get dynamic available time slots for a doctor on a specific date
router.get('/:id/available-slots', async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ error: 'Query parameter date (YYYY-MM-DD) is required.' });
    }

    // Parse day of week
    const targetDate = new Date(date + 'T00:00:00');
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayOfWeek = dayNames[targetDate.getDay()];

    // Get doctor availability rules for this day
    const schedules = await dbAsync.all(
      'SELECT * FROM doctor_availability WHERE doctor_id = ? AND day_of_week = ? AND status = 1',
      [id, dayOfWeek]
    );

    if (schedules.length === 0) {
      return res.json({
        date,
        dayOfWeek,
        available: false,
        message: `Doctor is not available on ${dayOfWeek}s.`,
        slots: []
      });
    }

    // Fetch existing booked or pending appointments for this date
    const bookedAppointments = await dbAsync.all(
      `SELECT appointment_time FROM appointments
       WHERE doctor_id = ? AND appointment_date = ? AND status IN ('pending', 'confirmed')`,
      [id, date]
    );

    const bookedTimes = new Set(bookedAppointments.map(a => a.appointment_time.substring(0, 5)));

    // Generate slots
    const slots = [];

    for (const sched of schedules) {
      const startMin = timeToMinutes(sched.start_time);
      const endMin = timeToMinutes(sched.end_time);
      const duration = sched.slot_duration || 30;

      for (let curr = startMin; curr + duration <= endMin; curr += duration) {
        const timeStr = minutesToTime(curr);
        const isBooked = bookedTimes.has(timeStr);

        slots.push({
          time: timeStr,
          formatted: formatDisplayTime(timeStr),
          isAvailable: !isBooked
        });
      }
    }

    res.json({
      date,
      dayOfWeek,
      available: slots.length > 0,
      totalSlots: slots.length,
      availableCount: slots.filter(s => s.isAvailable).length,
      slots
    });
  } catch (err) {
    console.error('Error computing available slots:', err);
    res.status(500).json({ error: 'Failed to compute availability slots.' });
  }
});

function formatDisplayTime(timeStr) {
  const [h, m] = timeStr.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const displayHour = h % 12 || 12;
  return `${displayHour}:${String(m).padStart(2, '0')} ${ampm}`;
}

// Doctor Availability Management (For logged-in doctor)
router.get('/my/availability', requireAuth, requireRole('doctor'), async (req, res) => {
  try {
    const doctor = await dbAsync.get('SELECT id FROM doctors WHERE user_id = ?', [req.user.id]);
    if (!doctor) return res.status(404).json({ error: 'Doctor record not found.' });

    const availability = await dbAsync.all(
      'SELECT * FROM doctor_availability WHERE doctor_id = ? ORDER BY id ASC',
      [doctor.id]
    );

    res.json(availability);
  } catch (err) {
    console.error('Error fetching availability:', err);
    res.status(500).json({ error: 'Failed to fetch availability schedule.' });
  }
});

// Update or set doctor availability schedule
router.post('/my/availability', requireAuth, requireRole('doctor'), async (req, res) => {
  try {
    const doctor = await dbAsync.get('SELECT id FROM doctors WHERE user_id = ?', [req.user.id]);
    if (!doctor) return res.status(404).json({ error: 'Doctor record not found.' });

    const { schedule } = req.body; // Array of { day_of_week, start_time, end_time, slot_duration, status }

    if (!Array.isArray(schedule)) {
      return res.status(400).json({ error: 'Schedule array is required.' });
    }

    // Delete existing and reinsert updated schedule
    await dbAsync.run('DELETE FROM doctor_availability WHERE doctor_id = ?', [doctor.id]);

    for (const item of schedule) {
      if (item.status) {
        await dbAsync.run(
          `INSERT INTO doctor_availability (doctor_id, day_of_week, start_time, end_time, slot_duration, status)
           VALUES (?, ?, ?, ?, ?, 1)`,
          [doctor.id, item.day_of_week, item.start_time, item.end_time, item.slot_duration || 30]
        );
      }
    }

    res.json({ message: 'Doctor availability schedule updated successfully.' });
  } catch (err) {
    console.error('Error updating availability:', err);
    res.status(500).json({ error: 'Failed to update availability schedule.' });
  }
});

module.exports = router;
