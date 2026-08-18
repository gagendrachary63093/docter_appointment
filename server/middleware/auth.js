const jwt = require('jsonwebtoken');
const { dbAsync } = require('../database');

const JWT_SECRET = process.env.JWT_SECRET || 'doctor_appointment_secret_key_2026';

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = await dbAsync.get('SELECT id, name, email, phone, role, status FROM users WHERE id = ?', [decoded.id]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid authentication token. User not found.' });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({ error: 'Your account is deactivated. Please contact support.' });
    }

    req.user = user;

    // Attach role-specific sub-record
    if (user.role === 'patient') {
      const patient = await dbAsync.get('SELECT * FROM patients WHERE user_id = ?', [user.id]);
      req.patient = patient;
    } else if (user.role === 'doctor') {
      const doctor = await dbAsync.get('SELECT * FROM doctors WHERE user_id = ?', [user.id]);
      req.doctor = doctor;
    }

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
};

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: `Access denied. Requires one of roles: ${roles.join(', ')}` });
    }
    next();
  };
};

module.exports = {
  JWT_SECRET,
  requireAuth,
  requireRole
};
