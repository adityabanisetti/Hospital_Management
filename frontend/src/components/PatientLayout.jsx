import { useCallback, useEffect, useMemo, useState } from 'react'
import { Outlet, useNavigate, useOutletContext } from 'react-router-dom'
import PatientSidebar from './PatientSidebar'
import PatientTopbar from './PatientTopbar'
import {
  MOCK_APPOINTMENTS,
  MOCK_NOTIFICATIONS,
  MOCK_PATIENT_PROFILE,
  MOCK_PRESCRIPTIONS,
} from '../data/mockPatientData'

const PROFILE_STORAGE_KEY = 'mediconnect_patient_profile_demo'
const PREFS_STORAGE_KEY = 'mediconnect_patient_prefs_demo'

const DEFAULT_NOTIFICATION_PREFS = {
  appointmentReminders: true,
  prescriptionAlerts: true,
  generalUpdates: true,
}

function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback
  } catch {
    return fallback
  }
}

function PatientLayout() {
  const navigate = useNavigate()
  const authContext = useOutletContext() || {}
  const { patient: authPatient, onLogout } = authContext

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  // Shared appointments state
  const [appointments, setAppointments] = useState(MOCK_APPOINTMENTS)

  // Shared patient profile state (merges auth identity + localStorage demo edits; never stores passwords)
  const [patientOverrides, setPatientOverrides] = useState(() =>
    readJsonStorage(PROFILE_STORAGE_KEY, {})
  )

  // Shared notification & appearance preferences
  const [notificationPrefs, setNotificationPrefs] = useState(() =>
    readJsonStorage(PREFS_STORAGE_KEY, DEFAULT_NOTIFICATION_PREFS)
  )
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('mediconnect_patient_theme') || 'light'
    } catch {
      return 'light'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('mediconnect_patient_theme', theme)
    } catch {
      // Ignore storage errors
    }
  }, [theme])

  const patient = useMemo(
    () => ({
      ...MOCK_PATIENT_PROFILE,
      ...(authPatient || {}),
      ...patientOverrides,
    }),
    [authPatient, patientOverrides]
  )

  const updatePatient = useCallback((updates) => {
    setPatientOverrides((prev) => {
      const next = { ...prev, ...updates }
      try {
        localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage errors (e.g., quota exceeded for large images)
      }
      return next
    })
  }, [])

  const updateNotificationPrefs = useCallback((updates) => {
    setNotificationPrefs((prev) => {
      const next = { ...prev, ...updates }
      try {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }, [])

  const addAppointment = useCallback((newAppointment) => {
    setAppointments((prev) => [newAppointment, ...prev])
  }, [])

  const rescheduleAppointment = useCallback(
    (appointmentId, { appointment_date, appointment_time }) => {
      setAppointments((prev) =>
        prev.map((item) =>
          item.id === appointmentId
            ? {
                ...item,
                appointment_date,
                appointment_time,
                status:
                  String(item.status || '').toLowerCase() === 'pending'
                    ? 'pending'
                    : 'confirmed',
              }
            : item
        )
      )
    },
    []
  )

  const cancelAppointment = useCallback((appointmentId) => {
    setAppointments((prev) =>
      prev.map((item) =>
        item.id === appointmentId ? { ...item, status: 'cancelled' } : item
      )
    )
  }, [])

  // Filter visible notifications based on user preferences
  const activeNotifications = useMemo(() => {
    return MOCK_NOTIFICATIONS.filter((item) => {
      const title = String(item.title || '').toLowerCase()
      if (title.includes('prescription')) {
        return notificationPrefs.prescriptionAlerts
      }
      if (title.includes('visit') || title.includes('check-up')) {
        return notificationPrefs.appointmentReminders
      }
      return notificationPrefs.generalUpdates
    })
  }, [notificationPrefs])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      if (onLogout) {
        await onLogout()
      } else {
        navigate('/login', { replace: true })
      }
    } finally {
      setIsLoggingOut(false)
    }
  }

  return (
    <div
      data-patient-theme={theme}
      className={`min-h-screen flex transition-colors duration-200 ${
        theme === 'dark'
          ? 'bg-slate-950 text-slate-100'
          : 'bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      <PatientSidebar
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        isLoggingOut={isLoggingOut}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <PatientTopbar
          patient={patient}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectProfile={() => navigate('/patient/profile')}
          notifications={activeNotifications}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <Outlet
            context={{
              patient,
              updatePatient,
              appointments,
              addAppointment,
              rescheduleAppointment,
              cancelAppointment,
              prescriptions: MOCK_PRESCRIPTIONS,
              notificationPrefs,
              updateNotificationPrefs,
              theme,
              setTheme,
              searchQuery,
              onClearSearch: () => setSearchQuery(''),
              onLogout: handleLogout,
            }}
          />
        </main>
      </div>
    </div>
  )
}

export default PatientLayout
