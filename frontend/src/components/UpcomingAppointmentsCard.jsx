import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  CalendarCheck,
  CalendarPlus,
  Clock,
  Eye,
  Stethoscope,
} from 'lucide-react'

const statusStyles = {
  confirmed: 'bg-[#DBEAFE] text-[#1D4ED8]',
  scheduled: 'bg-[#DBEAFE] text-[#1D4ED8]',
  upcoming: 'bg-[#CCFBF1]/80 text-[#0F766E]',
  pending: 'bg-amber-50 text-amber-700 border border-amber-200/70',
  completed: 'bg-emerald-50 text-emerald-700',
  cancelled: 'bg-rose-50 text-rose-700',
}

function UpcomingAppointmentsCard({
  appointments = [],
  onViewDetails,
  viewAllTo = '/patient/appointments',
  bookTo = '/patient/book-appointment',
}) {
  const upcoming = appointments.filter((item) => {
    const s = String(item.status || '').toLowerCase()
    return s !== 'completed' && s !== 'cancelled'
  })

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 flex flex-col"
    >
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <CalendarCheck className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Upcoming Appointments
            </h2>
            <p className="text-xs text-slate-500">
              Your scheduled doctor consultations
            </p>
          </div>
        </div>

        <Link
          to={viewAllTo}
          className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline shrink-0"
        >
          View All
        </Link>
      </div>

      <div className="mt-4 flex-1">
        {upcoming.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-6 text-center">
            <CalendarCheck
              className="w-8 h-8 text-slate-400 mx-auto mb-2"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-[#0F172A]">
              No upcoming appointments
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Book a visit with a specialist to see your upcoming schedule here.
            </p>
            <Link
              to={bookTo}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors"
            >
              <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
              Book Appointment
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {upcoming.slice(0, 4).map((appt) => {
              const statusKey = String(appt.status || 'pending').toLowerCase()
              const badgeClass =
                statusStyles[statusKey] || 'bg-slate-100 text-slate-700'

              return (
                <li
                  key={appt.id}
                  className="rounded-xl border border-slate-200/80 p-4 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/25 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                      <Stethoscope className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {appt.doctor_name || 'Assigned Doctor'}
                      </p>
                      <p className="text-xs font-medium text-[#0F766E] truncate">
                        {appt.specialization ||
                          appt.department ||
                          'General Medicine'}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <Clock
                          className="w-3.5 h-3.5 text-[#2563EB] shrink-0"
                          aria-hidden="true"
                        />
                        <span>
                          {appt.appointment_date} • {appt.appointment_time}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:flex-col sm:items-end shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${badgeClass}`}
                    >
                      {appt.status || 'Pending'}
                    </span>
                    {onViewDetails && (
                      <button
                        type="button"
                        onClick={() => onViewDetails(appt)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        View Details
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </motion.section>
  )
}

export default UpcomingAppointmentsCard
