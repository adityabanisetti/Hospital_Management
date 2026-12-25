import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  CalendarCheck,
  CalendarPlus,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  Loader2,
  LogOut,
  Mail,
  Phone,
  Pill,
  RefreshCw,
  ShieldCheck,
  Stethoscope,
  UserCircle,
} from 'lucide-react'
import PatientSidebar from '../components/PatientSidebar'
import PatientTopbar from '../components/PatientTopbar'
import DashboardOverviewCards from '../components/DashboardOverviewCards'
import UpcomingAppointmentsCard from '../components/UpcomingAppointmentsCard'
import RecentPrescriptionsCard from '../components/RecentPrescriptionsCard'
import {
  createPatientAppointment,
  fetchPatientAppointments,
  fetchPatientMedicalHistory,
  fetchPatientPrescriptions,
} from '../services/api'

const APPOINTMENT_STATUS_STYLES = {
  confirmed: 'bg-[#DBEAFE] text-[#1D4ED8]',
  scheduled: 'bg-[#DBEAFE] text-[#1D4ED8]',
  upcoming: 'bg-[#DBEAFE] text-[#1D4ED8]',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200/70',
  completed: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-rose-50 text-rose-700',
}

const APPOINTMENT_FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

function isEndpointPending(error) {
  return error?.status === 404 || error?.status === 501
}

function extractList(response, keys) {
  if (Array.isArray(response)) return response
  for (const key of keys) {
    if (Array.isArray(response?.[key])) return response[key]
  }
  return []
}

function formatDateTime(dateValue, timeValue) {
  if (!dateValue && !timeValue) return 'Schedule pending'
  if (dateValue && timeValue) return `${dateValue} • ${timeValue}`
  return dateValue || timeValue
}

function formatDateLabel(value) {
  if (!value) return 'Not available'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return String(value)
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function getInitials(fullName) {
  if (!fullName) return 'P'
  const parts = fullName.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function PatientDashboard() {
  const { patient, idToken, refreshProfile, onLogout } = useOutletContext()

  const [activeTab, setActiveTab] = useState('dashboard')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isRefreshingProfile, setIsRefreshingProfile] = useState(false)

  // Appointments state
  const [appointments, setAppointments] = useState([])
  const [appointmentsLoading, setAppointmentsLoading] = useState(true)
  const [appointmentsError, setAppointmentsError] = useState('')
  const [appointmentsPending, setAppointmentsPending] = useState(false)
  const [appointmentFilter, setAppointmentFilter] = useState('all')

  // Prescriptions state
  const [prescriptions, setPrescriptions] = useState([])
  const [prescriptionsLoading, setPrescriptionsLoading] = useState(true)
  const [prescriptionsError, setPrescriptionsError] = useState('')
  const [prescriptionsPending, setPrescriptionsPending] = useState(false)

  // Medical history state
  const [medicalHistory, setMedicalHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [historyError, setHistoryError] = useState('')
  const [historyPending, setHistoryPending] = useState(false)
  const [historyFetched, setHistoryFetched] = useState(false)

  // Booking form state
  const [bookingForm, setBookingForm] = useState({
    department: '',
    doctor_name: '',
    appointment_date: '',
    appointment_time: '',
    reason: '',
  })
  const [bookingErrors, setBookingErrors] = useState({})
  const [bookingSubmitting, setBookingSubmitting] = useState(false)
  const [bookingFeedback, setBookingFeedback] = useState(null)

  const loadAppointments = useCallback(async () => {
    if (!idToken) return
    setAppointmentsLoading(true)
    setAppointmentsError('')
    setAppointmentsPending(false)

    try {
      const response = await fetchPatientAppointments(idToken)
      setAppointments(extractList(response, ['appointments', 'data', 'items']))
    } catch (err) {
      if (isEndpointPending(err)) {
        setAppointments([])
        setAppointmentsPending(true)
      } else {
        setAppointmentsError(
          err.message || 'Unable to load appointments right now.'
        )
      }
    } finally {
      setAppointmentsLoading(false)
    }
  }, [idToken])

  const loadPrescriptions = useCallback(async () => {
    if (!idToken) return
    setPrescriptionsLoading(true)
    setPrescriptionsError('')
    setPrescriptionsPending(false)

    try {
      const response = await fetchPatientPrescriptions(idToken)
      setPrescriptions(
        extractList(response, ['prescriptions', 'data', 'items'])
      )
    } catch (err) {
      if (isEndpointPending(err)) {
        setPrescriptions([])
        setPrescriptionsPending(true)
      } else {
        setPrescriptionsError(
          err.message || 'Unable to load prescriptions right now.'
        )
      }
    } finally {
      setPrescriptionsLoading(false)
    }
  }, [idToken])

  const loadMedicalHistory = useCallback(async () => {
    if (!idToken) return
    setHistoryLoading(true)
    setHistoryError('')
    setHistoryPending(false)

    try {
      const response = await fetchPatientMedicalHistory(idToken)
      setMedicalHistory(
        extractList(response, ['history', 'medical_history', 'records', 'data'])
      )
    } catch (err) {
      if (isEndpointPending(err)) {
        setMedicalHistory([])
        setHistoryPending(true)
      } else {
        setHistoryError(
          err.message || 'Unable to load medical history right now.'
        )
      }
    } finally {
      setHistoryLoading(false)
      setHistoryFetched(true)
    }
  }, [idToken])

  useEffect(() => {
    if (!idToken) return undefined
    let active = true

    Promise.allSettled([
      fetchPatientAppointments(idToken),
      fetchPatientPrescriptions(idToken),
    ]).then(([apptResult, rxResult]) => {
      if (!active) return

      if (apptResult.status === 'fulfilled') {
        setAppointments(
          extractList(apptResult.value, ['appointments', 'data', 'items'])
        )
        setAppointmentsError('')
        setAppointmentsPending(false)
      } else if (isEndpointPending(apptResult.reason)) {
        setAppointments([])
        setAppointmentsError('')
        setAppointmentsPending(true)
      } else {
        setAppointmentsError(
          apptResult.reason?.message || 'Unable to load appointments right now.'
        )
      }
      setAppointmentsLoading(false)

      if (rxResult.status === 'fulfilled') {
        setPrescriptions(
          extractList(rxResult.value, ['prescriptions', 'data', 'items'])
        )
        setPrescriptionsError('')
        setPrescriptionsPending(false)
      } else if (isEndpointPending(rxResult.reason)) {
        setPrescriptions([])
        setPrescriptionsError('')
        setPrescriptionsPending(true)
      } else {
        setPrescriptionsError(
          rxResult.reason?.message || 'Unable to load prescriptions right now.'
        )
      }
      setPrescriptionsLoading(false)
    })

    return () => {
      active = false
    }
  }, [idToken])

  const handleSelectTab = useCallback(
    (tabId) => {
      setActiveTab(tabId)
      if (tabId === 'history' && !historyFetched) {
        loadMedicalHistory()
      }
    },
    [historyFetched, loadMedicalHistory]
  )

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await onLogout()
    } finally {
      setIsLoggingOut(false)
    }
  }

  const handleRefreshAll = () => {
    loadAppointments()
    loadPrescriptions()
    if (historyFetched) {
      loadMedicalHistory()
    }
  }

  const handleRefreshProfile = async () => {
    if (!refreshProfile) return
    setIsRefreshingProfile(true)
    try {
      await refreshProfile()
    } finally {
      setIsRefreshingProfile(false)
    }
  }

  const handleBookingChange = (event) => {
    const { name, value } = event.target
    setBookingForm((prev) => ({ ...prev, [name]: value }))
    setBookingFeedback(null)
    if (bookingErrors[name]) {
      setBookingErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleBookingSubmit = async (event) => {
    event.preventDefault()
    const nextErrors = {}

    if (!bookingForm.department.trim()) {
      nextErrors.department = 'Please enter or select a department.'
    }
    if (!bookingForm.appointment_date) {
      nextErrors.appointment_date = 'Please select a preferred date.'
    }
    if (!bookingForm.appointment_time) {
      nextErrors.appointment_time = 'Please select a preferred time.'
    }

    setBookingErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setBookingSubmitting(true)
    setBookingFeedback(null)

    try {
      const payload = {
        department: bookingForm.department.trim(),
        appointment_date: bookingForm.appointment_date,
        appointment_time: bookingForm.appointment_time,
      }
      if (bookingForm.doctor_name.trim()) {
        payload.doctor_name = bookingForm.doctor_name.trim()
      }
      if (bookingForm.reason.trim()) {
        payload.reason = bookingForm.reason.trim()
      }

      await createPatientAppointment(idToken, payload)
      setBookingFeedback({
        type: 'success',
        message: 'Appointment request submitted successfully.',
      })
      setBookingForm({
        department: '',
        doctor_name: '',
        appointment_date: '',
        appointment_time: '',
        reason: '',
      })
      loadAppointments()
    } catch (err) {
      if (isEndpointPending(err)) {
        setBookingFeedback({
          type: 'info',
          message:
            'Appointment booking API (POST /api/appointments) is not yet available on the backend.',
        })
      } else {
        setBookingFeedback({
          type: 'error',
          message:
            err.message || 'Unable to submit appointment request right now.',
        })
      }
    } finally {
      setBookingSubmitting(false)
    }
  }

  const filteredAppointments = appointments.filter((item) => {
    if (appointmentFilter === 'all') return true
    const status = String(item.status || '').toLowerCase()
    if (appointmentFilter === 'upcoming') {
      return (
        status === 'upcoming' ||
        status === 'confirmed' ||
        status === 'pending' ||
        status === 'scheduled'
      )
    }
    return status === appointmentFilter
  })

  const upcomingCount = appointments.filter((item) => {
    const s = String(item.status || '').toLowerCase()
    return (
      s === 'upcoming' ||
      s === 'confirmed' ||
      s === 'pending' ||
      s === 'scheduled'
    )
  }).length

  const isRefreshing = appointmentsLoading || prescriptionsLoading

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-[#0F172A]">
      <PatientSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onLogout={handleLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        isLoggingOut={isLoggingOut}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <PatientTopbar
          patient={patient}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSelectProfile={() => setActiveTab('profile')}
          notificationCount={upcomingCount}
        />

        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && (
              <motion.div
                key="tab-dashboard"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Dashboard Header Actions */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                      Patient Dashboard
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Overview of your upcoming visits and recent prescriptions
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleRefreshAll}
                      disabled={isRefreshing}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60 text-sm font-semibold text-[#0F172A] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-4 h-4 text-[#2563EB] ${
                          isRefreshing ? 'animate-spin' : ''
                        }`}
                        aria-hidden="true"
                      />
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('book')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                    >
                      <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                      Book Appointment
                    </button>
                  </div>
                </div>

                {/* KPI Overview Cards */}
                <DashboardOverviewCards
                  appointments={appointments}
                  isLoading={appointmentsLoading}
                  apiPending={appointmentsPending}
                />

                {/* Main Content Grid */}
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <UpcomingAppointmentsCard
                    appointments={appointments}
                    isLoading={appointmentsLoading}
                    error={appointmentsError}
                    apiPending={appointmentsPending}
                    onRetry={loadAppointments}
                    onBookAppointment={() => setActiveTab('book')}
                    onViewAll={() => setActiveTab('appointments')}
                  />

                  <RecentPrescriptionsCard
                    prescriptions={prescriptions}
                    isLoading={prescriptionsLoading}
                    error={prescriptionsError}
                    apiPending={prescriptionsPending}
                    onRetry={loadPrescriptions}
                    onViewAll={() => setActiveTab('prescriptions')}
                  />
                </div>

                {/* Quick Access Bar */}
                <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    Quick Actions
                  </h3>
                  <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab('appointments')}
                      className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/40 text-left transition-colors cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                        <CalendarCheck className="w-4.5 h-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A]">
                          My Appointments
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          View all scheduled visits
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectTab('history')}
                      className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/40 text-left transition-colors cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                        <ClipboardList className="w-4.5 h-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A]">
                          Medical History
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          Review past records
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveTab('profile')}
                      className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200/80 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/40 text-left transition-colors cursor-pointer"
                    >
                      <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                        <UserCircle className="w-4.5 h-4.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0F172A]">
                          My Profile
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          View account details
                        </p>
                      </div>
                    </button>
                  </div>
                </section>
              </motion.div>
            )}

            {activeTab === 'book' && (
              <motion.div
                key="tab-book"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="max-w-2xl space-y-6"
              >
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                    Book an Appointment
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Submit a consultation request through the MediConnect portal.
                  </p>
                </div>

                <form
                  onSubmit={handleBookingSubmit}
                  noValidate
                  className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-5"
                >
                  <div>
                    <label
                      htmlFor="book-department"
                      className="block text-sm font-semibold text-[#0F172A] mb-1.5"
                    >
                      Department <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="book-department"
                      name="department"
                      type="text"
                      value={bookingForm.department}
                      onChange={handleBookingChange}
                      placeholder="e.g., Cardiology, General Medicine, Pediatrics"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                    />
                    {bookingErrors.department && (
                      <p className="mt-1 text-xs font-medium text-rose-600">
                        {bookingErrors.department}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="book-doctor"
                      className="block text-sm font-semibold text-[#0F172A] mb-1.5"
                    >
                      Preferred Doctor{' '}
                      <span className="text-xs font-normal text-slate-500">
                        (Optional)
                      </span>
                    </label>
                    <input
                      id="book-doctor"
                      name="doctor_name"
                      type="text"
                      value={bookingForm.doctor_name}
                      onChange={handleBookingChange}
                      placeholder="Leave blank for next available specialist"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="book-date"
                        className="block text-sm font-semibold text-[#0F172A] mb-1.5"
                      >
                        Preferred Date <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="book-date"
                        name="appointment_date"
                        type="date"
                        value={bookingForm.appointment_date}
                        onChange={handleBookingChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                      />
                      {bookingErrors.appointment_date && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {bookingErrors.appointment_date}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="book-time"
                        className="block text-sm font-semibold text-[#0F172A] mb-1.5"
                      >
                        Preferred Time <span className="text-rose-500">*</span>
                      </label>
                      <input
                        id="book-time"
                        name="appointment_time"
                        type="time"
                        value={bookingForm.appointment_time}
                        onChange={handleBookingChange}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                      />
                      {bookingErrors.appointment_time && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {bookingErrors.appointment_time}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="book-reason"
                      className="block text-sm font-semibold text-[#0F172A] mb-1.5"
                    >
                      Reason for Visit{' '}
                      <span className="text-xs font-normal text-slate-500">
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      id="book-reason"
                      name="reason"
                      rows={3}
                      value={bookingForm.reason}
                      onChange={handleBookingChange}
                      placeholder="Briefly describe your symptoms or reason for consultation"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB] resize-none"
                    />
                  </div>

                  {bookingFeedback && (
                    <div
                      role="status"
                      className={`rounded-xl border p-3.5 flex items-start gap-2.5 text-sm ${
                        bookingFeedback.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : bookingFeedback.type === 'info'
                            ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]'
                            : 'bg-rose-50 border-rose-200 text-rose-800'
                      }`}
                    >
                      {bookingFeedback.type === 'success' ? (
                        <CheckCircle2
                          className="w-4.5 h-4.5 shrink-0 mt-0.5 text-emerald-600"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertCircle
                          className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${
                            bookingFeedback.type === 'info'
                              ? 'text-[#2563EB]'
                              : 'text-rose-600'
                          }`}
                          aria-hidden="true"
                        />
                      )}
                      <span>{bookingFeedback.message}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={bookingSubmitting}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {bookingSubmitting ? (
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <CalendarPlus className="w-4 h-4" aria-hidden="true" />
                      )}
                      {bookingSubmitting
                        ? 'Submitting...'
                        : 'Request Appointment'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('dashboard')}
                      className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      Back to Overview
                    </button>
                  </div>
                </form>
              </motion.div>
            )}

            {activeTab === 'appointments' && (
              <motion.div
                key="tab-appointments"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                      My Appointments
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Track your upcoming, completed, and cancelled visits
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={loadAppointments}
                      disabled={appointmentsLoading}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#BFDBFE] text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 text-[#2563EB] ${
                          appointmentsLoading ? 'animate-spin' : ''
                        }`}
                        aria-hidden="true"
                      />
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('book')}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                      Book New
                    </button>
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="flex flex-wrap gap-2">
                  {APPOINTMENT_FILTERS.map((filter) => {
                    const active = appointmentFilter === filter.id
                    return (
                      <button
                        key={filter.id}
                        type="button"
                        onClick={() => setAppointmentFilter(filter.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#2563EB] text-white shadow-xs'
                            : 'bg-white border border-slate-200 text-slate-600 hover:border-[#BFDBFE] hover:text-[#1D4ED8]'
                        }`}
                      >
                        {filter.label}
                      </button>
                    )
                  })}
                </div>

                <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
                  {appointmentsLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((item) => (
                        <div
                          key={item}
                          className="h-20 rounded-xl bg-slate-100 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : appointmentsPending ? (
                    <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE] p-6 text-center">
                      <CalendarCheck
                        className="w-8 h-8 text-[#2563EB] mx-auto mb-2.5"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-[#0F172A]">
                        Appointments API Not Yet Connected
                      </p>
                      <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                        Your full appointment history will appear here once{' '}
                        <code className="px-1.5 py-0.5 rounded bg-white text-[#1D4ED8] font-mono">
                          GET /api/appointments/my
                        </code>{' '}
                        is available on the backend.
                      </p>
                    </div>
                  ) : appointmentsError ? (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 text-sm text-rose-800">
                        <AlertCircle
                          className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{appointmentsError}</span>
                      </div>
                      <button
                        type="button"
                        onClick={loadAppointments}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline shrink-0 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        Retry
                      </button>
                    </div>
                  ) : filteredAppointments.length === 0 ? (
                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-8 text-center">
                      <CalendarCheck
                        className="w-8 h-8 text-slate-400 mx-auto mb-2"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-[#0F172A]">
                        No appointments found
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {appointmentFilter === 'all'
                          ? 'You have no recorded appointments yet.'
                          : `No ${appointmentFilter} appointments to display.`}
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {filteredAppointments.map((appt) => {
                        const statusKey = String(
                          appt.status || 'pending'
                        ).toLowerCase()
                        const badgeClass =
                          APPOINTMENT_STATUS_STYLES[statusKey] ||
                          'bg-slate-100 text-slate-700'

                        return (
                          <li
                            key={appt.id}
                            className="rounded-xl border border-slate-200/80 p-4 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/25 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="flex items-start gap-3 min-w-0">
                              <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                                <Stethoscope
                                  className="w-5 h-5"
                                  aria-hidden="true"
                                />
                              </span>
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#0F172A] truncate">
                                  {appt.doctor_name ||
                                    appt.doctorName ||
                                    'Assigned Doctor'}
                                </p>
                                <p className="text-xs text-slate-500 truncate">
                                  {appt.department || 'General Department'}
                                </p>
                                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-600">
                                  <Clock
                                    className="w-3.5 h-3.5 text-[#2563EB]"
                                    aria-hidden="true"
                                  />
                                  <span>
                                    {formatDateTime(
                                      appt.appointment_date || appt.date,
                                      appt.appointment_time || appt.time
                                    )}
                                  </span>
                                </p>
                                {appt.reason && (
                                  <p className="mt-1 text-xs text-slate-500">
                                    {appt.reason}
                                  </p>
                                )}
                              </div>
                            </div>

                            <span
                              className={`self-start sm:self-center px-3 py-1 rounded-full text-xs font-semibold capitalize ${badgeClass}`}
                            >
                              {appt.status || 'Pending'}
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </section>
              </motion.div>
            )}

            {activeTab === 'history' && (
              <motion.div
                key="tab-history"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                      Medical History
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Review past diagnoses, visits, and clinical notes
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={loadMedicalHistory}
                    disabled={historyLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#BFDBFE] text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-[#2563EB] ${
                        historyLoading ? 'animate-spin' : ''
                      }`}
                      aria-hidden="true"
                    />
                    Refresh
                  </button>
                </div>

                <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
                  {historyLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((item) => (
                        <div
                          key={item}
                          className="h-20 rounded-xl bg-slate-100 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : historyPending ? (
                    <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE] p-6 text-center">
                      <ClipboardList
                        className="w-8 h-8 text-[#2563EB] mx-auto mb-2.5"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-[#0F172A]">
                        Medical History API Not Yet Connected
                      </p>
                      <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                        Your medical records will appear here once{' '}
                        <code className="px-1.5 py-0.5 rounded bg-white text-[#1D4ED8] font-mono">
                          GET /api/medical-history/my
                        </code>{' '}
                        is implemented on the backend.
                      </p>
                    </div>
                  ) : historyError ? (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 text-sm text-rose-800">
                        <AlertCircle
                          className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{historyError}</span>
                      </div>
                      <button
                        type="button"
                        onClick={loadMedicalHistory}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline shrink-0 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        Retry
                      </button>
                    </div>
                  ) : medicalHistory.length === 0 ? (
                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-8 text-center">
                      <ClipboardList
                        className="w-8 h-8 text-slate-400 mx-auto mb-2"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-[#0F172A]">
                        No medical history records
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Records recorded by your doctors during visits will
                        appear here.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {medicalHistory.map((record, index) => (
                        <li
                          key={record.id ?? index}
                          className="rounded-xl border border-slate-200/80 p-4 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/25 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#0F172A]">
                                {record.diagnosis ||
                                  record.title ||
                                  'Medical Record'}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                {record.doctor_name ||
                                  record.doctorName ||
                                  'MediConnect Physician'}
                              </p>
                            </div>
                            {(record.record_date || record.date) && (
                              <span className="text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full shrink-0">
                                {record.record_date || record.date}
                              </span>
                            )}
                          </div>
                          {(record.notes || record.summary) && (
                            <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                              {record.notes || record.summary}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </motion.div>
            )}

            {activeTab === 'prescriptions' && (
              <motion.div
                key="tab-prescriptions"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                      Prescriptions
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      All digital prescriptions issued by your doctors
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={loadPrescriptions}
                    disabled={prescriptionsLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#BFDBFE] text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-[#2563EB] ${
                        prescriptionsLoading ? 'animate-spin' : ''
                      }`}
                      aria-hidden="true"
                    />
                    Refresh
                  </button>
                </div>

                <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
                  {prescriptionsLoading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((item) => (
                        <div
                          key={item}
                          className="h-20 rounded-xl bg-slate-100 animate-pulse"
                        />
                      ))}
                    </div>
                  ) : prescriptionsPending ? (
                    <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE] p-6 text-center">
                      <Pill
                        className="w-8 h-8 text-[#2563EB] mx-auto mb-2.5"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-[#0F172A]">
                        Prescriptions API Not Yet Connected
                      </p>
                      <p className="mt-1 text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                        Digital prescriptions will appear here once{' '}
                        <code className="px-1.5 py-0.5 rounded bg-white text-[#1D4ED8] font-mono">
                          GET /api/prescriptions/my
                        </code>{' '}
                        is implemented on the backend.
                      </p>
                    </div>
                  ) : prescriptionsError ? (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 text-sm text-rose-800">
                        <AlertCircle
                          className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{prescriptionsError}</span>
                      </div>
                      <button
                        type="button"
                        onClick={loadPrescriptions}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline shrink-0 cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        Retry
                      </button>
                    </div>
                  ) : prescriptions.length === 0 ? (
                    <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-8 text-center">
                      <FileText
                        className="w-8 h-8 text-slate-400 mx-auto mb-2"
                        aria-hidden="true"
                      />
                      <p className="text-sm font-semibold text-[#0F172A]">
                        No prescriptions available
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Prescriptions issued after your consultations will
                        appear here.
                      </p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {prescriptions.map((rx) => (
                        <li
                          key={rx.id}
                          className="rounded-xl border border-slate-200/80 p-4 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/25 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#0F172A]">
                                {rx.medication || rx.title || 'Prescription'}
                              </p>
                              <p className="mt-0.5 text-xs text-slate-500">
                                Prescribed by{' '}
                                {rx.doctor_name || rx.doctorName || 'Doctor'}
                              </p>
                            </div>
                            {(rx.prescribed_date || rx.date) && (
                              <span className="text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full shrink-0">
                                {rx.prescribed_date || rx.date}
                              </span>
                            )}
                          </div>
                          {rx.dosage && (
                            <p className="mt-2 text-xs font-medium text-slate-700">
                              Dosage: {rx.dosage}
                            </p>
                          )}
                          {rx.notes && (
                            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                              {rx.notes}
                            </p>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </motion.div>
            )}

            {activeTab === 'profile' && (
              <motion.div
                key="tab-profile"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="max-w-3xl space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
                      My Profile
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Your authenticated MediConnect patient account details
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleRefreshProfile}
                    disabled={isRefreshingProfile}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#BFDBFE] text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer disabled:opacity-60 self-start sm:self-auto"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 text-[#2563EB] ${
                        isRefreshingProfile ? 'animate-spin' : ''
                      }`}
                      aria-hidden="true"
                    />
                    Refresh Profile
                  </button>
                </div>

                <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
                  <div className="bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] px-6 py-6 text-white flex flex-col sm:flex-row sm:items-center gap-4">
                    <span className="w-16 h-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center text-2xl font-bold shrink-0">
                      {getInitials(patient?.full_name)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-xl font-bold truncate">
                        {patient?.full_name || 'Patient'}
                      </h3>
                      <p className="text-sm text-blue-100 truncate">
                        {patient?.email || 'No email on file'}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold capitalize">
                        <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        {patient?.role || 'patient'} account
                      </span>
                    </div>
                  </div>

                  <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                        <UserCircle
                          className="w-3.5 h-3.5 text-[#2563EB]"
                          aria-hidden="true"
                        />
                        Full Name
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
                        {patient?.full_name || 'Not provided'}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                        <Mail
                          className="w-3.5 h-3.5 text-[#2563EB]"
                          aria-hidden="true"
                        />
                        Email Address
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#0F172A] break-all">
                        {patient?.email || 'Not provided'}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                        <Phone
                          className="w-3.5 h-3.5 text-[#2563EB]"
                          aria-hidden="true"
                        />
                        Phone Number
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
                        {patient?.phone || 'Not provided'}
                      </p>
                    </div>

                    <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                        <Clock
                          className="w-3.5 h-3.5 text-[#2563EB]"
                          aria-hidden="true"
                        />
                        Member Since
                      </p>
                      <p className="mt-1.5 text-sm font-semibold text-[#0F172A]">
                        {formatDateLabel(patient?.created_at)}
                      </p>
                    </div>
                  </div>

                  <div className="px-6 py-4 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={handleLogout}
                      disabled={isLoggingOut}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      {isLoggingOut ? 'Signing Out...' : 'Logout'}
                    </button>
                  </div>
                </section>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

export default PatientDashboard
