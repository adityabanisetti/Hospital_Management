import { motion } from 'framer-motion'
import { Calendar, CheckCircle2, Clock, FileText } from 'lucide-react'

function DashboardOverviewCards({
  appointments = [],
  prescriptions = [],
  isLoading = false,
}) {
  const totalCount = appointments.length
  const upcomingCount = appointments.filter((item) => {
    const s = String(item.status || '').toLowerCase()
    return (
      s === 'upcoming' ||
      s === 'confirmed' ||
      s === 'pending' ||
      s === 'scheduled'
    )
  }).length
  const completedCount = appointments.filter(
    (item) => String(item.status || '').toLowerCase() === 'completed'
  ).length
  const prescriptionsCount = prescriptions.length

  const stats = [
    {
      label: 'Total Appointments',
      value: totalCount,
      subtitle: 'All recorded visits',
      icon: Calendar,
      accentBg: 'bg-[#EFF6FF]',
      accentText: 'text-[#2563EB]',
      borderHover: 'hover:border-[#BFDBFE]',
    },
    {
      label: 'Upcoming Appointments',
      value: upcomingCount,
      subtitle: 'Scheduled consultations',
      icon: Clock,
      accentBg: 'bg-[#DBEAFE]',
      accentText: 'text-[#1D4ED8]',
      borderHover: 'hover:border-[#93C5FD]',
    },
    {
      label: 'Completed Appointments',
      value: completedCount,
      subtitle: 'Past consultations',
      icon: CheckCircle2,
      accentBg: 'bg-[#CCFBF1]/70',
      accentText: 'text-[#0F766E]',
      borderHover: 'hover:border-[#99F6E4]',
    },
    {
      label: 'Available Prescriptions',
      value: prescriptionsCount,
      subtitle: 'Ready to review',
      icon: FileText,
      accentBg: 'bg-sky-50',
      accentText: 'text-sky-700',
      borderHover: 'hover:border-sky-200',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
      {stats.map((stat, index) => {
        const Icon = stat.icon
        return (
          <motion.article
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.05 }}
            whileHover={{ y: -3 }}
            className={`bg-white rounded-2xl border border-slate-200/80 ${stat.borderHover} p-5 shadow-xs hover:shadow-md transition-all`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {stat.label}
                </p>
                {isLoading ? (
                  <div className="mt-3 h-8 w-16 rounded-lg bg-slate-100 animate-pulse" />
                ) : (
                  <p className="mt-2 text-3xl font-bold text-[#0F172A]">
                    {stat.value}
                  </p>
                )}
              </div>

              <span
                className={`w-11 h-11 rounded-xl ${stat.accentBg} ${stat.accentText} flex items-center justify-center shrink-0`}
              >
                <Icon className="w-5 h-5" aria-hidden="true" />
              </span>
            </div>

            <p className="mt-3 text-xs text-slate-500">{stat.subtitle}</p>
          </motion.article>
        )
      })}
    </div>
  )
}

export default DashboardOverviewCards
