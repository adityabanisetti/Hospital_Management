import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, LayoutDashboard } from 'lucide-react'

function PatientPlaceholderPage({
  title,
  description,
  emptyTitle,
  emptyDescription,
  icon: Icon = LayoutDashboard,
  actionLabel = 'Back to Dashboard',
  actionTo = '/patient/dashboard',
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            {title}
          </h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>

        <Link
          to={actionTo}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60 text-sm font-semibold text-[#0F172A] transition-colors self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          {actionLabel}
        </Link>
      </div>

      {/* Empty / Coming Soon Card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs px-6 py-12 sm:py-16 text-center">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#EFF6FF] to-[#CCFBF1]/70 text-[#2563EB] flex items-center justify-center mx-auto mb-4 shadow-xs">
          <Icon className="w-7 h-7" aria-hidden="true" />
        </div>

        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#CCFBF1]/70 text-[#0F766E] text-xs font-semibold mb-3">
          Frontend Placeholder • Ready for Next Phase
        </span>

        <h3 className="text-lg font-bold text-[#0F172A]">{emptyTitle}</h3>
        <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          {emptyDescription}
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/patient/dashboard"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
            Return to Dashboard
          </Link>
        </div>
      </section>
    </motion.div>
  )
}

export default PatientPlaceholderPage
