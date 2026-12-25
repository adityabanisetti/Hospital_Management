import { motion } from 'framer-motion'
import {
  BriefcaseMedical,
  CalendarPlus,
  Eye,
  MapPin,
  Star,
} from 'lucide-react'

function getDoctorInitials(name) {
  if (!name) return 'DR'
  const cleaned = name.replace(/^Dr\.?\s+/i, '').trim()
  const parts = cleaned.split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function DoctorCard({ doctor, isSelected = false, onViewProfile, onBook }) {
  const gradient =
    doctor.avatar_gradient || 'from-[#2563EB] to-[#0F766E]'

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      whileHover={{ y: -3 }}
      className={`bg-white rounded-2xl border p-5 shadow-xs hover:shadow-md transition-all flex flex-col ${
        isSelected
          ? 'border-[#2563EB] ring-2 ring-[#2563EB]/15'
          : 'border-slate-200/80 hover:border-[#BFDBFE]'
      }`}
    >
      {/* Top Header: Avatar, Name, Specialization & Rating */}
      <div className="flex items-start gap-3.5">
        <span
          className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} text-white font-bold text-lg flex items-center justify-center shrink-0 shadow-xs`}
          aria-hidden="true"
        >
          {getDoctorInitials(doctor.name)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-[#0F172A] truncate">
              {doctor.name}
            </h3>
            {doctor.rating && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold shrink-0">
                <Star
                  className="w-3 h-3 fill-amber-500 text-amber-500"
                  aria-hidden="true"
                />
                {doctor.rating}
              </span>
            )}
          </div>
          <p className="text-sm font-medium text-[#0F766E] truncate">
            {doctor.specialization}
          </p>
          <p className="text-xs text-slate-500 truncate mt-0.5">
            {doctor.department}
          </p>
        </div>
      </div>

      {/* Metadata Row */}
      <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
        <div className="flex items-center gap-1.5 text-slate-600">
          <BriefcaseMedical
            className="w-3.5 h-3.5 text-[#2563EB] shrink-0"
            aria-hidden="true"
          />
          <span className="truncate">{doctor.experience} exp.</span>
        </div>

        <div className="flex items-center justify-end gap-1.5">
          <span className="text-slate-500">Fee:</span>
          <span className="font-bold text-[#0F172A]">
            ₹{doctor.consultation_fee}
          </span>
        </div>
      </div>

      {/* Location & Availability */}
      <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
        <span className="inline-flex items-center gap-1 text-slate-500 truncate">
          <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{doctor.location}</span>
        </span>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
            doctor.available
              ? 'bg-[#CCFBF1]/75 text-[#0F766E]'
              : 'bg-amber-50 text-amber-700 border border-amber-200/70'
          }`}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              doctor.available ? 'bg-[#0F766E]' : 'bg-amber-500'
            }`}
            aria-hidden="true"
          />
          {doctor.availability_label}
        </span>
      </div>

      {/* Actions */}
      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onViewProfile(doctor)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-200 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
          View Profile
        </button>

        <button
          type="button"
          onClick={() => onBook(doctor)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
        >
          <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
          Book Now
        </button>
      </div>
    </motion.article>
  )
}

export default DoctorCard
