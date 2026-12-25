import { useCallback, useEffect, useState } from 'react'
import { Navigate, Outlet, useNavigate } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { AlertCircle, Loader2, LogOut, RefreshCw, ShieldAlert } from 'lucide-react'
import { auth, isFirebaseClientConfigured } from '../config/firebase'
import { fetchCurrentUserProfile } from '../services/api'

function ProtectedPatientRoute() {
  const navigate = useNavigate()
  const [status, setStatus] = useState(() =>
    isFirebaseClientConfigured() && auth ? 'checking' : 'unauthenticated'
  ) // 'checking' | 'authorized' | 'unauthenticated' | 'forbidden' | 'error'
  const [patient, setPatient] = useState(null)
  const [idToken, setIdToken] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [firebaseUser, setFirebaseUser] = useState(null)

  const loadPatientProfile = useCallback(async (user) => {
    if (!user) {
      setPatient(null)
      setIdToken('')
      setStatus('unauthenticated')
      return
    }

    setStatus('checking')
    setErrorMessage('')

    try {
      const token = await user.getIdToken()
      const response = await fetchCurrentUserProfile(token)
      const profile = response?.user

      if (!profile) {
        setStatus('error')
        setErrorMessage('Patient profile could not be loaded from the server.')
        return
      }

      if (profile.role !== 'patient') {
        setStatus('forbidden')
        setErrorMessage(
          `Access restricted to Patient accounts. Your account role is "${profile.role}".`
        )
        return
      }

      setPatient(profile)
      setIdToken(token)
      setStatus('authorized')
    } catch (err) {
      setStatus('error')
      setErrorMessage(
        err.message || 'Unable to verify your patient profile with the server.'
      )
    }
  }, [])

  useEffect(() => {
    if (!isFirebaseClientConfigured() || !auth) {
      return undefined
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user)
      loadPatientProfile(user)
    })

    return () => unsubscribe()
  }, [loadPatientProfile])

  const handleLogout = useCallback(async () => {
    if (auth) {
      await signOut(auth).catch(() => {})
    }
    setPatient(null)
    setIdToken('')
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
            Verifying Patient Session
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Loading your MediConnect profile...
          </p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    return <Navigate to="/login" replace />
  }

  if (status === 'forbidden') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-lg font-bold text-[#0F172A]">
            Patient Access Required
          </h1>
          <p className="mt-2 text-sm text-slate-600">{errorMessage}</p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-6 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            Return to Login
          </button>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 max-w-md w-full text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h1 className="text-lg font-bold text-[#0F172A]">
            Could Not Load Patient Profile
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {errorMessage}
          </p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => loadPatientProfile(firebaseUser)}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              Retry
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Outlet
      context={{
        patient,
        idToken,
        refreshProfile: () => loadPatientProfile(firebaseUser),
        onLogout: handleLogout,
      }}
    />
  )
}

export default ProtectedPatientRoute
