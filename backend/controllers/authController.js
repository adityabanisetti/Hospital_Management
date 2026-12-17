const { query } = require('../config/db');

const USER_SELECT_FIELDS =
  'id, firebase_uid, full_name, email, phone, role, created_at, updated_at';

const PHONE_REGEX = /^[+\d\s()-]{7,20}$/;

/**
 * Validate patient registration payload.
 * Returns normalized values or a validation error message.
 */
function validateRegistrationInput(body) {
  if (!body || typeof body !== 'object') {
    return { error: 'Request body must be a JSON object' };
  }

  if (body.role !== undefined && body.role !== 'patient') {
    return {
      statusCode: 403,
      error: 'Self-registration is restricted to patient accounts. Role cannot be chosen by client.',
    };
  }

  const rawName = typeof body.full_name === 'string' ? body.full_name.trim() : '';
  if (!rawName) {
    return { error: 'full_name is required' };
  }
  if (rawName.length < 2 || rawName.length > 150) {
    return { error: 'full_name must be between 2 and 150 characters' };
  }

  let normalizedPhone = null;
  if (body.phone !== undefined && body.phone !== null && String(body.phone).trim() !== '') {
    const rawPhone = String(body.phone).trim();
    if (!PHONE_REGEX.test(rawPhone)) {
      return { error: 'phone must be 7 to 20 characters and contain only digits, spaces, +, -, or parentheses' };
    }
    normalizedPhone = rawPhone;
  }

  return {
    fullName: rawName,
    phone: normalizedPhone,
  };
}

/**
 * POST /api/auth/register
 * Registers a patient in MySQL using verified Firebase UID and email.
 */
async function registerPatient(req, res, next) {
  try {
    const { uid, email } = req.firebaseUser || {};

    if (!uid || !email) {
      return res.status(400).json({
        success: false,
        message: 'Verified Firebase token must include a valid UID and email address',
      });
    }

    const validation = validateRegistrationInput(req.body);
    if (validation.error) {
      return res.status(validation.statusCode || 400).json({
        success: false,
        message: validation.error,
      });
    }

    const [existingUsers] = await query(
      `SELECT id, firebase_uid, email FROM users WHERE firebase_uid = ? OR email = ? LIMIT 1`,
      [uid, email]
    );

    if (existingUsers.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'User account is already registered',
      });
    }

    // Role is always enforced on the server for public self-registration.
    const assignedRole = 'patient';

    const [insertResult] = await query(
      `INSERT INTO users (firebase_uid, full_name, email, phone, role)
       VALUES (?, ?, ?, ?, ?)`,
      [uid, validation.fullName, email, validation.phone, assignedRole]
    );

    const [createdRows] = await query(
      `SELECT ${USER_SELECT_FIELDS} FROM users WHERE id = ? LIMIT 1`,
      [insertResult.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'Patient registered successfully',
      user: createdRows[0],
    });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'User account is already registered',
      });
    }
    return next(err);
  }
}

/**
 * GET /api/auth/me
 * Retrieves the authenticated user's profile and role from MySQL.
 */
async function getMe(req, res, next) {
  try {
    const { uid } = req.firebaseUser || {};

    if (!uid) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    const [rows] = await query(
      `SELECT ${USER_SELECT_FIELDS} FROM users WHERE firebase_uid = ? LIMIT 1`,
      [uid]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found. Please complete registration first.',
      });
    }

    return res.status(200).json({
      success: true,
      user: rows[0],
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  registerPatient,
  getMe,
};
