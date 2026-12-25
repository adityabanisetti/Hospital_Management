import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CalendarCheck,
  CalendarClock,
  CalendarPlus,
  CalendarX2,
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  RotateCcw,
  Search,
  Stethoscope,
  X,
} from 'lucide-react'
import { MOCK_DOCTORS } from '../data/mockPatientData'

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'completed', label: 'Completed' },
  { id: 'cancelled', label: 'Cancelled' },
]

const STATUS_STYLES = {
  confirmed: 'bg-[#DBEAFE] text-[#1D4ED8]',
  scheduled: 'bg-[#DBEAFE] text-[#1D4ED8]',
  upcoming: 'bg-[#CCFBF1]/80 text-[#0F766E]',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200/70',
  completed: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-rose-50 text-rose-700',
}

const DEFAULT_TIME_SLOTS = [
  '09:30 AM',
  '10:30 AM',
  '12:00 PM',
  '02:00 PM',
  '03:30 PM',
  '04:30 PM',
]

function isUpcomingStatus(status) {
  const s = String(status || '').toLowerCase()
  return (
    s === 'upcoming' ||
    s === 'confirmed' ||
    s === 'pending' ||
    s === 'scheduled'
  )
}

function getDoctorInitials(name) {
  if (!name) return 'DR'
  const cleaned = name.replace(/^Dr\.?\s+/i, '').trim()
  const parts = cleaned.split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function getTodayIso() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatDisplayDate(isoDate) {
  if (!isoDate) return ''
  const [year, month, day] = isoDate.split('-').map(Number)
  if (!year || !month || !day) return isoDate
  const parsed = new Date(year, month - 1, day)
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  })
}

function toComparableDateKey(dateValue) {
  if (!dateValue) return ''
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return ''
  const year = parsed.getFullYear()
  const month = String(parsed.getMonth() + 1).padStart(2, '0')
  const day = String(parsed.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function getTimeSlotsForDoctor(doctorName) {
  const match = MOCK_DOCTORS.find(
    (doc) => doc.name.toLowerCase() === String(doctorName || '').toLowerCase()
  )
  return match?.time_slots || DEFAULT_TIME_SLOTS
}

function MyAppointments() {
  const {
    appointments = [],
    rescheduleAppointment,
    cancelAppointment,
  } = useOutletContext() || {}

  const todayIso = useMemo(() => getTodayIso(), [])

  // Filters
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  // Modals & toast banner
  const [detailsAppointment, setDetailsAppointment] = useState(null)
  const [rescheduleTarget, setRescheduleTarget] = useState(null)
  const [rescheduleDate, setRescheduleDate] = useState('')
  const [rescheduleTime, setRescheduleTime] = useState('')
  const [rescheduleError, setRescheduleError] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [notice, setNotice] = useState(null)

  // Live summary counts derived from appointment state
  const summaryCounts = useMemo(() => {
    let upcoming = 0
    let completed = 0
    let cancelled = 0

    for (const appt of appointments) {
      const s = String(appt.status || '').toLowerCase()
      if (s === 'completed') completed += 1
      else if (s === 'cancelled') cancelled += 1
      else if (isUpcomingStatus(s)) upcoming += 1
    }

    return {
      total: appointments.length,
      upcoming,
      completed,
      cancelled,
    }
  }, [appointments])

  const filteredAppointments = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return appointments.filter((appt) => {
      const status = String(appt.status || '').toLowerCase()

      if (statusFilter === 'upcoming' && !isUpcomingStatus(status)) return false
      if (statusFilter === 'completed' && status !== 'completed') return false
      if (statusFilter === 'cancelled' && status !== 'cancelled') return false

      if (query) {
        const matchesDoctor = String(appt.doctor_name || '')
          .toLowerCase()
          .includes(query)
        const matchesSpec = String(appt.specialization || appt.department || '')
          .toLowerCase()
          .includes(query)
        if (!matchesDoctor && !matchesSpec) return false
      }

      if (dateFilter) {
        const apptKey = toComparableDateKey(appt.appointment_date)
        if (apptKey !== dateFilter) return false
      }

      return true
    })
  }, [appointments, statusFilter, searchTerm, dateFilter])

  const hasActiveFilters =
    statusFilter !== 'all' || Boolean(searchTerm.trim()) || Boolean(dateFilter)

  const handleClearFilters = () => {
    setStatusFilter('all')
    setSearchTerm('')
    setDateFilter('')
  }

  const openRescheduleModal = (appt) => {
    setRescheduleTarget(appt)
    setRescheduleDate('')
    setRescheduleTime('')
    setRescheduleError('')
  }

  const handleConfirmReschedule = (event) => {
    event.preventDefault()

    if (!rescheduleDate) {
      setRescheduleError('Please select a new appointment date.')
      return
    }
    if (!rescheduleTime) {
      setRescheduleError('Please select a new available time slot.')
      return
    }

    const formattedDate = formatDisplayDate(rescheduleDate)
    if (rescheduleAppointment) {
      rescheduleAppointment(rescheduleTarget.id, {
        appointment_date: formattedDate,
        appointment_time: rescheduleTime,
      })
    }

    setNotice({
      type: 'success',
      message: `Appointment with ${rescheduleTarget.doctor_name} rescheduled to ${formattedDate} at ${rescheduleTime}.`,
    })
    setRescheduleTarget(null)
    setRescheduleDate('')
    setRescheduleTime('')
    setRescheduleError('')
  }

  const handleConfirmCancel = () => {
    if (!cancelTarget) return
    if (cancelAppointment) {
      cancelAppointment(cancelTarget.id)
    }
    setNotice({
      type: 'info',
      message: `Appointment with ${cancelTarget.doctor_name} (${cancelTarget.booking_ref || cancelTarget.id}) has been cancelled for this session.`,
    })
    setCancelTarget(null)
  }

  const summaryCards = [
    {
      label: 'Total Appointments',
      value: summaryCounts.total,
      icon: Calendar,
      accentBg: 'bg-[#EFF6FF]',
      accentText: 'text-[#2563EB]',
      subtitle: 'All session visits',
    },
    {
      label: 'Upcoming',
      value: summaryCounts.upcoming,
      icon: CalendarClock,
      accentBg: 'bg-[#DBEAFE]',
      accentText: 'text-[#1D4ED8]',
      subtitle: 'Scheduled & pending',
    },
    {
      label: 'Completed',
      value: summaryCounts.completed,
      icon: CheckCircle2,
      accentBg: 'bg-[#CCFBF1]/70',
      accentText: 'text-[#0F766E]',
      subtitle: 'Finished visits',
    },
    {
      label: 'Cancelled',
      value: summaryCounts.cancelled,
      icon: CalendarX2,
      accentBg: 'bg-rose-50',
      accentText: 'text-rose-600',
      subtitle: 'Cancelled bookings',
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            My Appointments
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Track, reschedule, or cancel your appointments. Changes apply to
            mock data for the current session only.
          </p>
        </div>

        <Link
          to="/patient/book-appointment"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0F766E] hover:opacity-95 text-white text-sm font-semibold shadow-sm transition-opacity self-start sm:self-auto"
        >
          <CalendarPlus className="w-4 h-4" aria-hidden="true" />
          Book Appointment
        </Link>
      </div>

      {/* Feedback Notification Banner */}
      <AnimatePresence>
        {notice && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 text-sm ${
              notice.type === 'success'
                ? 'bg-[#CCFBF1]/45 border-[#0F766E]/25 text-[#0F172A]'
                : 'bg-[#EFF6FF] border-[#BFDBFE] text-[#1E3A8A]'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className={`w-4.5 h-4.5 shrink-0 mt-0.5 ${
                  notice.type === 'success'
                    ? 'text-[#0F766E]'
                    : 'text-[#2563EB]'
                }`}
                aria-hidden="true"
              />
              <span>{notice.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="text-slate-500 hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {summaryCards.map((card, index) => {
          const Icon = card.icon
          return (
            <motion.article
              key={card.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.05 }}
              whileHover={{ y: -2 }}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs hover:shadow-md transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {card.label}
                  </p>
                  <p className="mt-2 text-3xl font-bold text-[#0F172A]">
                    {card.value}
                  </p>
                </div>
                <span
                  className={`w-11 h-11 rounded-xl ${card.accentBg} ${card.accentText} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-xs text-slate-500">{card.subtitle}</p>
            </motion.article>
          )
        })}
      </div>

      {/* Filters Section */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 space-y-4">
        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:border-[#BFDBFE] hover:text-[#1D4ED8]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {/* Search, Date & Clear Row */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative flex items-center">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by doctor name or specialization..."
              aria-label="Search appointments"
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="Clear search"
                className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="md:col-span-4">
            <label htmlFor="appointment-date-filter" className="sr-only">
              Filter by appointment date
            </label>
            <input
              id="appointment-date-filter"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
          </div>

          <div className="md:col-span-2">
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              className="w-full h-full min-h-[42px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-[#BFDBFE] disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </section>

      {/* Appointment Listing */}
      {filteredAppointments.length === 0 ? (
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto mb-3">
            <CalendarCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-[#0F172A]">
            No appointments match your filters
          </h3>
          <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
            {hasActiveFilters
              ? 'Try clearing your search or choosing a different status tab.'
              : 'You have not scheduled any appointments yet.'}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-[#0F172A] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Clear Filters
              </button>
            )}
            <Link
              to="/patient/book-appointment"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
            >
              <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
              Book Appointment
            </Link>
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {filteredAppointments.map((appt) => {
            const statusKey = String(appt.status || 'pending').toLowerCase()
            const badgeClass =
              STATUS_STYLES[statusKey] || 'bg-slate-100 text-slate-700'
            const canModify =
              statusKey !== 'completed' && statusKey !== 'cancelled'

            return (
              <motion.article
                key={appt.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="bg-white rounded-2xl border border-slate-200/80 hover:border-[#BFDBFE] shadow-xs hover:shadow-md transition-all p-5 flex flex-col"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0F766E] text-white font-bold text-sm flex items-center justify-center shrink-0">
                      {getDoctorInitials(appt.doctor_name)}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#0F172A] truncate">
                        {appt.doctor_name}
                      </h3>
                      <p className="text-xs font-medium text-[#0F766E] truncate">
                        {appt.specialization ||
                          appt.department ||
                          'General Medicine'}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5 font-mono">
                        Ref: {appt.booking_ref || appt.id}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize shrink-0 ${badgeClass}`}
                  >
                    {appt.status || 'Pending'}
                  </span>
                </div>

                {/* Details Grid */}
                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-slate-400 font-medium">Date</p>
                    <p className="mt-0.5 font-semibold text-[#0F172A] flex items-center gap-1">
                      <Calendar
                        className="w-3.5 h-3.5 text-[#2563EB] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{appt.appointment_date}</span>
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-400 font-medium">Time</p>
                    <p className="mt-0.5 font-semibold text-[#0F172A] flex items-center gap-1">
                      <Clock
                        className="w-3.5 h-3.5 text-[#0F766E] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="truncate">{appt.appointment_time}</span>
                    </p>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-slate-400 font-medium">Fee</p>
                    <p className="mt-0.5 font-bold text-[#0F172A]">
                      {appt.consultation_fee
                        ? `₹${appt.consultation_fee}`
                        : '—'}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-5 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDetailsAppointment(appt)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                    View Details
                  </button>

                  {canModify && (
                    <>
                      <button
                        type="button"
                        onClick={() => openRescheduleModal(appt)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] text-[#1D4ED8] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <CalendarClock className="w-3.5 h-3.5" aria-hidden="true" />
                        Reschedule
                      </button>

                      <button
                        type="button"
                        onClick={() => setCancelTarget(appt)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors cursor-pointer ml-auto"
                      >
                        <CalendarX2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </motion.article>
            )
          })}
        </div>
      )}

      {/* View Details Modal */}
      <AnimatePresence>
        {detailsAppointment && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="my-apt-details-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDetailsAppointment(null)}
              className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                    <Stethoscope className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3
                      id="my-apt-details-title"
                      className="text-base font-bold text-[#0F172A]"
                    >
                      Appointment Details
                    </h3>
                    <p className="text-xs text-slate-500 font-mono">
                      Ref: {detailsAppointment.booking_ref || detailsAppointment.id}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailsAppointment(null)}
                  aria-label="Close appointment details"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[#0F172A]">
                      {detailsAppointment.doctor_name}
                    </p>
                    <p className="text-xs text-[#0F766E]">
                      {detailsAppointment.specialization}
                      {detailsAppointment.department
                        ? ` • ${detailsAppointment.department}`
                        : ''}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                      STATUS_STYLES[
                        String(detailsAppointment.status || '').toLowerCase()
                      ] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {detailsAppointment.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
                      <Clock
                        className="w-3.5 h-3.5 text-[#2563EB]"
                        aria-hidden="true"
                      />
                      Schedule
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                      {detailsAppointment.appointment_date}
                    </p>
                    <p className="text-xs text-slate-600">
                      {detailsAppointment.appointment_time}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
                      <MapPin
                        className="w-3.5 h-3.5 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      Location
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                      {detailsAppointment.location || 'Main Hospital Campus'}
                    </p>
                  </div>
                </div>

                {detailsAppointment.consultation_fee && (
                  <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs">
                    <span className="font-semibold text-slate-600">
                      Consultation Fee
                    </span>
                    <span className="font-bold text-[#0F766E]">
                      ₹{detailsAppointment.consultation_fee}
                    </span>
                  </div>
                )}

                {detailsAppointment.reason && (
                  <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE]/70 p-3">
                    <p className="text-[11px] font-semibold uppercase text-[#1D4ED8]">
                      Notes / Reason
                    </p>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                      {detailsAppointment.reason}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setDetailsAppointment(null)}
                className="mt-5 w-full py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Reschedule Modal */}
      <AnimatePresence>
        {rescheduleTarget && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reschedule-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setRescheduleTarget(null)}
              className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6"
            >
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h3
                    id="reschedule-modal-title"
                    className="text-base font-bold text-[#0F172A]"
                  >
                    Reschedule Appointment
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {rescheduleTarget.doctor_name} •{' '}
                    {rescheduleTarget.specialization}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setRescheduleTarget(null)}
                  aria-label="Close reschedule dialog"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <form
                onSubmit={handleConfirmReschedule}
                noValidate
                className="mt-4 space-y-4"
              >
                <div className="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
                  Current schedule:{' '}
                  <strong className="text-[#0F172A]">
                    {rescheduleTarget.appointment_date} at{' '}
                    {rescheduleTarget.appointment_time}
                  </strong>
                </div>

                <div>
                  <label
                    htmlFor="reschedule-date"
                    className="block text-sm font-semibold text-[#0F172A] mb-1.5"
                  >
                    New Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="reschedule-date"
                    type="date"
                    min={todayIso}
                    value={rescheduleDate}
                    onChange={(e) => {
                      setRescheduleDate(e.target.value)
                      setRescheduleTime('')
                      setRescheduleError('')
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                  />
                </div>

                <div>
                  <p className="text-sm font-semibold text-[#0F172A] mb-2">
                    Select New Time Slot <span className="text-rose-500">*</span>
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {getTimeSlotsForDoctor(rescheduleTarget.doctor_name).map(
                      (slot) => {
                        const active = rescheduleTime === slot
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => {
                              setRescheduleTime(slot)
                              setRescheduleError('')
                            }}
                            className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                              active
                                ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs'
                                : 'bg-white text-[#0F172A] border-slate-200 hover:border-[#2563EB] hover:bg-[#EFF6FF]/60'
                            }`}
                          >
                            {slot}
                          </button>
                        )
                      }
                    )}
                  </div>
                </div>

                {rescheduleError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2 text-xs font-medium text-rose-700"
                  >
                    <AlertCircle
                      className="w-4 h-4 shrink-0 mt-0.5 text-rose-600"
                      aria-hidden="true"
                    />
                    <span>{rescheduleError}</span>
                  </div>
                )}

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setRescheduleTarget(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    Save New Time
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cancel Confirmation Modal */}
      <AnimatePresence>
        {cancelTarget && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cancel-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCancelTarget(null)}
              className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-full max-w-sm bg-white rounded-2xl border border-slate-200 shadow-xl p-6 text-center"
            >
              <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-3">
                <AlertTriangle className="w-6 h-6" aria-hidden="true" />
              </div>

              <h3
                id="cancel-modal-title"
                className="text-base font-bold text-[#0F172A]"
              >
                Cancel Appointment?
              </h3>
              <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                Are you sure you want to cancel your appointment with{' '}
                <strong className="text-[#0F172A]">
                  {cancelTarget.doctor_name}
                </strong>{' '}
                scheduled for {cancelTarget.appointment_date} at{' '}
                {cancelTarget.appointment_time}?
              </p>

              <div className="mt-6 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setCancelTarget(null)}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-[#0F172A] hover:bg-slate-50 cursor-pointer"
                >
                  Keep Appointment
                </button>
                <button
                  type="button"
                  onClick={handleConfirmCancel}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Yes, Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default MyAppointments
