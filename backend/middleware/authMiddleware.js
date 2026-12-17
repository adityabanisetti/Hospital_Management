const { verifyIdToken } = require('../config/firebase');
const { query } = require('../config/db');

/**
 * Verify Firebase ID token from Authorization: Bearer <token>.
 * Attaches decoded identity to req.firebaseUser.
 */
async function verifyFirebaseToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authorization header with Bearer token is required',
      });
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Bearer token must not be empty',
      });
    }

    const decodedToken = await verifyIdToken(token);

    req.firebaseUser = {
      uid: decodedToken.uid,
      email: decodedToken.email || null,
      emailVerified: Boolean(decodedToken.email_verified),
    };

    return next();
  } catch (err) {
    if (err.code === 'FIREBASE_NOT_CONFIGURED') {
      return res.status(503).json({
        success: false,
        message: err.message,
      });
    }

    if (typeof err.code === 'string' && err.code.startsWith('auth/')) {
      const message =
        err.code === 'auth/id-token-expired'
          ? 'Firebase ID token has expired'
          : 'Invalid Firebase ID token';

      return res.status(401).json({
        success: false,
        message,
        code: err.code,
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Failed to verify Firebase ID token',
    });
  }
}

/**
 * Authorize access based on the user's MySQL-stored role.
 * Must be chained after verifyFirebaseToken.
 * @param  {...string} allowedRoles
 */
function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      if (!req.firebaseUser || !req.firebaseUser.uid) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      const [rows] = await query(
        'SELECT id, firebase_uid, full_name, email, phone, role, created_at, updated_at FROM users WHERE firebase_uid = ? LIMIT 1',
        [req.firebaseUser.uid]
      );

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User profile not found. Complete registration first.',
        });
      }

      const user = rows[0];
      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: insufficient permissions for this resource',
        });
      }

      req.user = user;
      return next();
    } catch (err) {
      return next(err);
    }
  };
}

module.exports = {
  verifyFirebaseToken,
  requireRole,
};
