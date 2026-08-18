const express = require('express');
const router = express.Router();
const { dbAsync } = require('../database');
const { requireAuth, requireRole } = require('../middleware/auth');

// Get all active specializations
router.get('/', async (req, res) => {
  try {
    const specializations = await dbAsync.all(`
      SELECT s.*, COUNT(d.id) as doctor_count
      FROM specializations s
      LEFT JOIN doctors d ON s.id = d.specialization_id AND d.approval_status = 'approved'
      GROUP BY s.id
      ORDER BY s.name ASC
    `);
    res.json(specializations);
  } catch (err) {
    console.error('Error getting specializations:', err);
    res.status(500).json({ error: 'Failed to fetch specializations' });
  }
});

// Admin Add Specialization
router.post('/', requireAuth, requireRole('admin'), async (req, res) => {
  try {
    const { name, icon = 'HeartPulse', description = '' } = req.body;
    if (!name) {
      return res.status(400).json({ error: 'Specialization name is required.' });
    }

    const resDb = await dbAsync.run(
      'INSERT INTO specializations (name, icon, description, status) VALUES (?, ?, ?, 1)',
      [name, icon, description]
    );

    res.status(201).json({
      message: 'Specialization added successfully.',
      id: resDb.lastID
    });
  } catch (err) {
    console.error('Error adding specialization:', err);
    res.status(500).json({ error: 'Failed to create specialization.' });
  }
});

module.exports = router;
