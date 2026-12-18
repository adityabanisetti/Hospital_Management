import { motion } from 'framer-motion'
import { AlertCircle, FileText, Pill, RefreshCw } from 'lucide-react'

function RecentPrescriptionsCard({
  prescriptions = [],
  isLoading,
  error,
  apiPending,
  onRetry,
  onViewAll,
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.18 }}
      className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 flex flex-col"
    >
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
            <FileText className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              Recent Prescriptions
            </h2>
            <p className="text-xs text-slate-500">
              Latest prescribed medications &amp; notes
            </p>
          </div>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline cursor-pointer"
          >
            View All
          </button>
        )}
      </div>

      <div className="mt-4 flex-1">
        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="h-20 rounded-xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : apiPending ? (
          <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE] p-5 text-center">
            <Pill
              className="w-8 h-8 text-[#2563EB] mx-auto mb-2.5"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-[#0F172A]">
              Prescriptions API Not Yet Connected
            </p>
            <p className="mt-1 text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
              Digital prescriptions from MySQL will appear here once{' '}
              <code className="px-1.5 py-0.5 rounded bg-white text-[#1D4ED8] font-mono">
                GET /api/prescriptions/my
              </code>{' '}
              is implemented on the backend.
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl bg-rose-50 border border-rose-200 p-4 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-rose-800">
              <AlertCircle
                className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 hover:underline shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                Retry
              </button>
            )}
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-6 text-center">
            <FileText
              className="w-8 h-8 text-slate-400 mx-auto mb-2"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-[#0F172A]">
              No prescriptions available
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Prescriptions issued by your doctor after a consultation will show
              here.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {prescriptions.slice(0, 4).map((rx) => (
              <li
                key={rx.id}
                className="rounded-xl border border-slate-200/80 p-4 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/25 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] truncate">
                      {rx.medication || rx.title || 'Prescription'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Prescribed by {rx.doctor_name || rx.doctorName || 'Doctor'}
                    </p>
                  </div>
                  {(rx.prescribed_date || rx.date) && (
                    <span className="text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full shrink-0">
                      {rx.prescribed_date || rx.date}
                    </span>
                  )}
                </div>
                {(rx.dosage || rx.notes) && (
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {rx.dosage || rx.notes}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.section>
  )
}

export default RecentPrescriptionsCard
