import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, FileText } from 'lucide-react'

function RecentPrescriptionsCard({
  prescriptions = [],
  onViewPrescription,
  viewAllTo = '/patient/prescriptions',
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.16 }}
      className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 flex flex-col"
    >
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#CCFBF1]/70 text-[#0F766E] flex items-center justify-center shrink-0">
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

        <Link
          to={viewAllTo}
          className="text-xs font-semibold text-[#2563EB] hover:text-[#1D4ED8] hover:underline shrink-0"
        >
          View All
        </Link>
      </div>

      <div className="mt-4 flex-1">
        {prescriptions.length === 0 ? (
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
                className="rounded-xl border border-slate-200/80 p-4 hover:border-[#99F6E4] hover:bg-[#CCFBF1]/15 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0F172A] truncate">
                      {rx.title || rx.medication || 'Prescription'}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Prescribed by {rx.doctor_name || 'Doctor'}
                    </p>
                  </div>
                  {rx.prescribed_date && (
                    <span className="text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full shrink-0">
                      {rx.prescribed_date}
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-center justify-between gap-3">
                  <p className="text-xs text-slate-600 truncate">
                    {rx.dosage || rx.notes || 'View prescription for details.'}
                  </p>
                  {onViewPrescription && (
                    <button
                      type="button"
                      onClick={() => onViewPrescription(rx)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:text-[#115E59] hover:underline shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      View Prescription
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </motion.section>
  )
}

export default RecentPrescriptionsCard
