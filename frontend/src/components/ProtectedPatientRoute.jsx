import { useCallback, useEffect, useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { Loader2 } from 'lucide-react'
import { auth, isFirebaseClientConfigured } from '../config/firebase'
import { MOCK_PATIENT_PROFILE } from '../data/mockPatientData'

const SESSION_KEY = 'mediconnect_patient_session'

function readStoredPatientSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function buildPatientFromUser(user, storedSession) {
  if (user) {
    const fallbackName =
      user.displayName ||
      storedSession?.full_name ||
      (user.email ? user.email.split('@')[0] : MOCK_PATIENT_PROFILE.full_name)
    return {
      ...MOCK_PATIENT_PROFILE,
      id: user.uid || MOCK_PATIENT_PROFILE.id,
      full_name: fallbackName,
      email: user.email || MOCK_PATIENT_PROFILE.email,
      role: 'patient',
    }
  }

  if (storedSession) {
    return {
      ...MOCK_PATIENT_PROFILE,
      ...storedSession,
      role: 'patient',
    }
  }

  return null
}

function ProtectedPatientRoute() {
  const navigate = useNavigate()
  const [status, setStatus] = useState(() => {
    if (readStoredPatientSession()) return 'authorized'
    return isFirebaseClientConfigured() && auth ? 'checking' : 'unauthenticated'
  })
  const [patient, setPatient] = useState(() =>
    buildPatientFromUser(null, readStoredPatientSession())
  )

  useEffect(() => {
    if (!isFirebaseClientConfigured() || !auth) {
      return undefined
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const stored = readStoredPatientSession()
      const resolved = buildPatientFromUser(user, stored)
      if (resolved) {
        setPatient(resolved)
        setStatus('authorized')
      } else {
        setPatient(null)
        setStatus('unauthenticated')
      }
    })

    return () => unsubscribe()
  }, [])

  const handleLogout = useCallback(async () => {
    try {
      sessionStorage.removeItem(SESSION_KEY)
    } catch {
      // Ignore storage errors
    }
    if (auth) {
      await signOut(auth).catch(() => {})
    }
    setPatient(null)
    navigate('/login', { replace: true })
  }, [navigate])

  if (status === 'checking') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-8 py-7 flex flex-col items-center text-center max-w-sm w-full">
          <Loader2
            className="w-8 h-8 text-[#2563EB] animate-spin mb-3"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-[#0F172A]">
            Loading Patient Portal
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Checking your MediConnect session...
          </p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated' || !patient) {
    return <Navigate to="/login" replace />
  }

  return (
    <Outlet
      context={{
        patient,
        onLogout: handleLogout,
      }}
    />
  )
}

export default ProtectedPatientRoute
