import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  CalendarCheck,
  CalendarPlus,
  ClipboardList,
  Clock,
  FileText,
  MapPin,
  Pill,
  Stethoscope,
  X,
} from 'lucide-react'
import DashboardOverviewCards from '../components/DashboardOverviewCards'
import UpcomingAppointmentsCard from '../components/UpcomingAppointmentsCard'
import RecentPrescriptionsCard from '../components/RecentPrescriptionsCard'

const quickActions = [
  {
    title: 'Book an Appointment',
    description: 'Schedule a new doctor visit',
    to: '/patient/book-appointment',
    icon: CalendarPlus,
    accentBg: 'bg-[#EFF6FF]',
    accentText: 'text-[#2563EB]',
    hoverBorder: 'hover:border-[#93C5FD]',
  },
  {
    title: 'View Appointments',
    description: 'Check upcoming & past visits',
    to: '/patient/appointments',
    icon: CalendarCheck,
    accentBg: 'bg-[#DBEAFE]',
    accentText: 'text-[#1D4ED8]',
    hoverBorder: 'hover:border-[#93C5FD]',
  },
  {
    title: 'View Prescriptions',
    description: 'Access medications & notes',
    to: '/patient/prescriptions',
    icon: FileText,
    accentBg: 'bg-[#CCFBF1]/70',
    accentText: 'text-[#0F766E]',
    hoverBorder: 'hover:border-[#5EEAD4]',
  },
  {
    title: 'View Medical History',
    description: 'Review your health records',
    to: '/patient/medical-history',
    icon: ClipboardList,
    accentBg: 'bg-sky-50',
    accentText: 'text-sky-700',
    hoverBorder: 'hover:border-sky-300',
  },
]

function PatientDashboard() {
  const {
    patient,
    appointments = [],
    prescriptions = [],
    searchQuery = '',
    onClearSearch,
  } = useOutletContext()

  const [selectedAppointment, setSelectedAppointment] = useState(null)
  const [selectedPrescription, setSelectedPrescription] = useState(null)

  const normalizedQuery = searchQuery.trim().toLowerCase()

  const filteredAppointments = useMemo(() => {
    if (!normalizedQuery) return appointments
    return appointments.filter((item) =>
      [
        item.doctor_name,
        item.specialization,
        item.department,
        item.status,
        item.appointment_date,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(normalizedQuery))
    )
  }, [appointments, normalizedQuery])

  const filteredPrescriptions = useMemo(() => {
    if (!normalizedQuery) return prescriptions
    return prescriptions.filter((item) =>
      [
        item.title,
        item.medication,
        item.doctor_name,
        item.specialization,
        item.prescribed_date,
      ]
        .filter(Boolean)
        .some((val) => String(val).toLowerCase().includes(normalizedQuery))
    )
  }, [prescriptions, normalizedQuery])

  const firstName = patient?.full_name?.trim().split(/\s+/)[0] || 'Patient'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            Patient Dashboard
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s your health overview, {firstName}. All data shown is
            sample mock data for frontend preview.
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

      {/* Active Search Filter Notice */}
      {normalizedQuery && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-xs text-[#1D4ED8]">
          <span>
            Showing results matching{' '}
            <strong className="font-semibold">&ldquo;{searchQuery}&rdquo;</strong>
          </span>
          {onClearSearch && (
            <button
              type="button"
              onClick={onClearSearch}
              className="font-semibold hover:underline cursor-pointer"
            >
              Clear filter
            </button>
          )}
        </div>
      )}

      {/* 4 Overview Summary Cards */}
      <DashboardOverviewCards
        appointments={appointments}
        prescriptions={prescriptions}
      />

      {/* Upcoming Appointments & Recent Prescriptions */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <UpcomingAppointmentsCard
          appointments={filteredAppointments}
          onViewDetails={setSelectedAppointment}
        />

        <RecentPrescriptionsCard
          prescriptions={filteredPrescriptions}
          onViewPrescription={setSelectedPrescription}
        />
      </div>

      {/* Quick Actions */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Quick Actions
            </h2>
            <p className="text-xs text-slate-500">
              Jump straight to key patient portal sections
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.to}
                to={action.to}
                className={`group flex flex-col justify-between gap-3 p-4 rounded-xl border border-slate-200/80 ${action.hoverBorder} hover:bg-slate-50/70 transition-all`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`w-10 h-10 rounded-xl ${action.accentBg} ${action.accentText} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-slate-400 group-hover:text-[#2563EB] group-hover:translate-x-0.5 transition-all"
                    aria-hidden="true"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {action.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {action.description}
                  </p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Appointment Details Modal */}
      <AnimatePresence>
        {selectedAppointment && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="appointment-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedAppointment(null)}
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
                      id="appointment-modal-title"
                      className="text-base font-bold text-[#0F172A]"
                    >
                      Appointment Details
                    </h3>
                    <p className="text-xs font-medium text-[#0F766E] capitalize">
                      Status: {selectedAppointment.status}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedAppointment(null)}
                  aria-label="Close appointment details"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Doctor
                  </p>
                  <p className="font-semibold text-[#0F172A]">
                    {selectedAppointment.doctor_name}
                  </p>
                  <p className="text-xs text-[#0F766E]">
                    {selectedAppointment.specialization}
                    {selectedAppointment.department
                      ? ` • ${selectedAppointment.department}`
                      : ''}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                      Schedule
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                      {selectedAppointment.appointment_date}
                    </p>
                    <p className="text-xs text-slate-600">
                      {selectedAppointment.appointment_time}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-[11px] font-semibold uppercase text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                      Location
                    </p>
                    <p className="mt-1 text-xs font-semibold text-[#0F172A]">
                      {selectedAppointment.location || 'Main Hospital Campus'}
                    </p>
                  </div>
                </div>

                {selectedAppointment.reason && (
                  <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE]/70 p-3">
                    <p className="text-[11px] font-semibold uppercase text-[#1D4ED8]">
                      Reason for Visit
                    </p>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                      {selectedAppointment.reason}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedAppointment(null)}
                className="mt-5 w-full py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Prescription Details Modal */}
      <AnimatePresence>
        {selectedPrescription && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="prescription-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPrescription(null)}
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
                  <span className="w-10 h-10 rounded-xl bg-[#CCFBF1]/70 text-[#0F766E] flex items-center justify-center shrink-0">
                    <Pill className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3
                      id="prescription-modal-title"
                      className="text-base font-bold text-[#0F172A]"
                    >
                      {selectedPrescription.title}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Issued {selectedPrescription.prescribed_date}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPrescription(null)}
                  aria-label="Close prescription details"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Prescribed By
                  </p>
                  <p className="font-semibold text-[#0F172A]">
                    {selectedPrescription.doctor_name}
                  </p>
                  {selectedPrescription.specialization && (
                    <p className="text-xs text-[#0F766E]">
                      {selectedPrescription.specialization}
                    </p>
                  )}
                </div>

                <div className="rounded-xl bg-slate-50 p-3 space-y-1.5">
                  <p className="text-xs">
                    <span className="font-semibold text-slate-600">
                      Medication:{' '}
                    </span>
                    <span className="text-[#0F172A] font-medium">
                      {selectedPrescription.medication}
                    </span>
                  </p>
                  <p className="text-xs">
                    <span className="font-semibold text-slate-600">
                      Dosage:{' '}
                    </span>
                    <span className="text-[#0F172A]">
                      {selectedPrescription.dosage}
                    </span>
                  </p>
                  {selectedPrescription.duration && (
                    <p className="text-xs">
                      <span className="font-semibold text-slate-600">
                        Duration:{' '}
                      </span>
                      <span className="text-[#0F172A]">
                        {selectedPrescription.duration}
                      </span>
                    </p>
                  )}
                </div>

                {selectedPrescription.notes && (
                  <div className="rounded-xl bg-[#CCFBF1]/35 border border-[#0F766E]/20 p-3">
                    <p className="text-[11px] font-semibold uppercase text-[#0F766E]">
                      Doctor&apos;s Notes
                    </p>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                      {selectedPrescription.notes}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setSelectedPrescription(null)}
                className="mt-5 w-full py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default PatientDashboard
