const { initializeApp, getApps, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const REQUIRED_FIREBASE_ENV = [
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
];

let initError = null;

function getMissingFirebaseEnv() {
  return REQUIRED_FIREBASE_ENV.filter((key) => !process.env[key] || !process.env[key].trim());
}

function isFirebaseConfigured() {
  return getMissingFirebaseEnv().length === 0;
}

function initializeFirebase() {
  if (getApps().length > 0) {
    return { initialized: true };
  }

  const missing = getMissingFirebaseEnv();
  if (missing.length > 0) {
    initError = `Missing Firebase environment variables: ${missing.join(', ')}`;
    return { initialized: false, error: initError };
  }

  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

    initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID.trim(),
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL.trim(),
        privateKey,
      }),
    });

    initError = null;
    return { initialized: true };
  } catch (err) {
    initError = err.message;
    return { initialized: false, error: initError };
  }
}

function getFirebaseStatus() {
  if (getApps().length > 0) {
    return { initialized: true };
  }

  return initializeFirebase();
}

/**
 * Verify a Firebase ID token using the Firebase Admin SDK.
 * @param {string} idToken
 * @returns {Promise<import('firebase-admin/auth').DecodedIdToken>}
 */
async function verifyIdToken(idToken) {
  const status = getFirebaseStatus();
  if (!status.initialized) {
    const error = new Error(status.error || 'Firebase Admin SDK is not configured');
    error.statusCode = 503;
    error.code = 'FIREBASE_NOT_CONFIGURED';
    throw error;
  }

  return getAuth().verifyIdToken(idToken);
}

module.exports = {
  initializeFirebase,
  getFirebaseStatus,
  isFirebaseConfigured,
  getMissingFirebaseEnv,
  verifyIdToken,
};
