import { getApp, getApps, initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
  messagingSenderId:
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
}

const REQUIRED_CLIENT_ENV = [
  { key: 'VITE_FIREBASE_API_KEY', value: firebaseConfig.apiKey },
  { key: 'VITE_FIREBASE_AUTH_DOMAIN', value: firebaseConfig.authDomain },
  { key: 'VITE_FIREBASE_PROJECT_ID', value: firebaseConfig.projectId },
  { key: 'VITE_FIREBASE_APP_ID', value: firebaseConfig.appId },
]

export function getMissingFirebaseClientEnv() {
  return REQUIRED_CLIENT_ENV.filter((item) => !item.value).map(
    (item) => item.key
  )
}

export function isFirebaseClientConfigured() {
  return getMissingFirebaseClientEnv().length === 0
}

let firebaseApp = null
let auth = null

if (isFirebaseClientConfigured()) {
  firebaseApp =
    getApps().length > 0 ? getApp() : initializeApp(firebaseConfig)
  auth = getAuth(firebaseApp)
}

const FIREBASE_ERROR_MESSAGES = {
  'auth/invalid-credential':
    'Invalid email or password. Please check your credentials and try again.',
  'auth/wrong-password':
    'Incorrect password. Please try again or reset your password.',
  'auth/user-not-found': 'No account was found with this email address.',
  'auth/user-disabled':
    'This account has been disabled. Please contact hospital support.',
  'auth/email-already-in-use':
    'An account with this email address already exists.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/weak-password':
    'Password is too weak. Use at least 6 characters (8+ recommended).',
  'auth/too-many-requests':
    'Too many attempts. Please wait a moment before trying again.',
  'auth/network-request-failed':
    'Network error while reaching Firebase. Check your internet connection.',
}

export function getFirebaseAuthErrorMessage(error) {
  if (!error) return 'Authentication failed. Please try again.'
  if (error.code && FIREBASE_ERROR_MESSAGES[error.code]) {
    return FIREBASE_ERROR_MESSAGES[error.code]
  }
  return error.message || 'Authentication failed. Please try again.'
}

export { firebaseApp, auth }
