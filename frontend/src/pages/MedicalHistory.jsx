import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  AlertTriangle,
  Calendar,
  ClipboardList,
  Eye,
  FileBarChart2,
  FileText,
  HeartPulse,
  Hospital,
  Pill,
  Printer,
  RotateCcw,
  Scissors,
  Search,
  Stethoscope,
  X,
} from 'lucide-react'
import {
  MOCK_MEDICAL_HISTORY,
  MOCK_PATIENT_PROFILE,
} from '../data/mockPatientData'

const CATEGORY_TABS = [
  'All',
  'Consultation',
  'Follow-up',
  'Lab Review',
  'Annual Check-up',
]

const CATEGORY_BADGES = {
  Consultation: 'bg-[#EFF6FF] text-[#1D4ED8]',
  'Follow-up': 'bg-[#CCFBF1]/80 text-[#0F766E]',
  'Lab Review': 'bg-sky-50 text-sky-700',
  'Annual Check-up': 'bg-indigo-50 text-indigo-700',
}

const CONDITION_STATUS_STYLES = {
  Managed: 'bg-[#CCFBF1]/80 text-[#0F766E]',
  'Under Treatment': 'bg-[#DBEAFE] text-[#1D4ED8]',
  Active: 'bg-amber-50 text-amber-700 border border-amber-200/70',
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

function MedicalHistory() {
  const { patient } = useOutletContext() || {}
  const activePatient = patient || MOCK_PATIENT_PROFILE

  const {
    allergies = [],
    conditions = [],
    surgeries = [],
    medications = [],
    reports = [],
    consultations = [],
  } = MOCK_MEDICAL_HISTORY

  // Timeline filters
  const [categoryFilter, setCategoryFilter] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [selectedRecord, setSelectedRecord] = useState(null)

  const filteredConsultations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return consultations.filter((record) => {
      if (categoryFilter !== 'All' && record.category !== categoryFilter) {
        return false
      }

      if (query) {
        const matchesDiagnosis = String(record.diagnosis || '')
          .toLowerCase()
          .includes(query)
        const matchesDoctor = String(record.doctor_name || '')
          .toLowerCase()
          .includes(query)
        const matchesSpec = String(record.specialization || '')
          .toLowerCase()
          .includes(query)
        if (!matchesDiagnosis && !matchesDoctor && !matchesSpec) return false
      }

      if (dateFilter) {
        if (toComparableDateKey(record.visit_date) !== dateFilter) return false
      }

      return true
    })
  }, [consultations, categoryFilter, searchTerm, dateFilter])

  const hasActiveFilters =
    categoryFilter !== 'All' || Boolean(searchTerm.trim()) || Boolean(dateFilter)

  const handleClearFilters = () => {
    setCategoryFilter('All')
    setSearchTerm('')
    setDateFilter('')
  }

  const handlePrint = () => {
    window.print()
  }

  const summaryCards = [
    {
      label: 'Total Consultations',
      value: consultations.length,
      subtitle: 'Recorded visits',
      icon: Stethoscope,
      accentBg: 'bg-[#EFF6FF]',
      accentText: 'text-[#2563EB]',
    },
    {
      label: 'Recorded Conditions',
      value: conditions.length,
      subtitle: 'Ongoing & managed',
      icon: HeartPulse,
      accentBg: 'bg-[#DBEAFE]',
      accentText: 'text-[#1D4ED8]',
    },
    {
      label: 'Recorded Allergies',
      value: allergies.length,
      subtitle: 'Known sensitivities',
      icon: AlertTriangle,
      accentBg: 'bg-amber-50',
      accentText: 'text-amber-600',
    },
    {
      label: 'Medical Reports',
      value: reports.length,
      subtitle: 'Labs & imaging summaries',
      icon: FileBarChart2,
      accentBg: 'bg-[#CCFBF1]/70',
      accentText: 'text-[#0F766E]',
    },
  ]

  return (
    <motion.div
      id="printable-medical-history"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="space-y-6"
    >
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            Medical History
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review your allergies, conditions, surgeries, current medications,
            and chronological consultation timeline.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-semibold text-[#1D4ED8]">
            Sample / Demo Data
          </span>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
            Print Summary
          </button>
        </div>
      </div>

      {/* Print-only Patient Header */}
      <div className="hidden print:block rounded-xl border border-slate-200 p-4 text-xs mb-4">
        <p className="font-bold text-base text-[#0F172A]">
          MediConnect Medical History Summary (Sample / Demo Data)
        </p>
        <p className="mt-1 text-slate-600">
          Patient: <strong>{activePatient.full_name}</strong> •{' '}
          {activePatient.email} • Phone: {activePatient.phone || 'Not provided'}
        </p>
      </div>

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

      {/* Health Information Sections (2x2 Grid) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Allergies */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-3.5 border-b border-slate-100">
            <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">Allergies</h3>
              <p className="text-xs text-slate-500">
                Known medication, food &amp; environmental allergies
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3">
            {allergies.map((allergy) => (
              <li
                key={allergy.id}
                className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">
                      {allergy.name}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {allergy.category} • Recorded {allergy.recorded_date}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100/80 text-amber-800 text-[11px] font-semibold shrink-0">
                    {allergy.severity}
                  </span>
                </div>
                {allergy.notes && (
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {allergy.notes}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Existing Medical Conditions */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-3.5 border-b border-slate-100">
            <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
              <Activity className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Existing Medical Conditions
              </h3>
              <p className="text-xs text-slate-500">
                Active and monitored diagnoses
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3">
            {conditions.map((condition) => (
              <li
                key={condition.id}
                className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {condition.name}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {condition.doctor_name}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Recorded {condition.recorded_date}
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                    CONDITION_STATUS_STYLES[condition.status] ||
                    'bg-slate-200 text-slate-700'
                  }`}
                >
                  {condition.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Past Surgeries */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-3.5 border-b border-slate-100">
            <span className="w-9 h-9 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <Scissors className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Past Surgeries
              </h3>
              <p className="text-xs text-slate-500">
                Historical procedures and recovery notes
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3">
            {surgeries.map((surgery) => (
              <li
                key={surgery.id}
                className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {surgery.procedure}
                  </p>
                  <span className="text-[11px] font-medium text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full shrink-0">
                    {surgery.date}
                  </span>
                </div>
                <p className="text-xs text-[#0F766E] font-medium mt-0.5">
                  {surgery.hospital}
                </p>
                {surgery.notes && (
                  <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                    {surgery.notes}
                  </p>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* Current Medications */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-3.5 border-b border-slate-100">
            <span className="w-9 h-9 rounded-xl bg-[#CCFBF1]/70 text-[#0F766E] flex items-center justify-center shrink-0">
              <Pill className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Current Medications
              </h3>
              <p className="text-xs text-slate-500">
                Active medicines and dosage schedule
              </p>
            </div>
          </div>

          <ul className="mt-4 space-y-3">
            {medications.map((med) => (
              <li
                key={med.id}
                className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {med.name}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    {med.dosage} • {med.frequency}
                  </p>
                </div>
                <span className="text-[11px] font-medium text-[#0F766E] bg-[#CCFBF1]/60 px-2.5 py-0.5 rounded-full shrink-0">
                  {med.prescribing_doctor}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Medical History Timeline Section */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
              <ClipboardList className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Consultation Timeline
              </h3>
              <p className="text-xs text-slate-500">
                Chronological history of past doctor visits and treatments
              </p>
            </div>
          </div>
          <span className="text-xs text-slate-500">
            Showing{' '}
            <strong className="text-[#0F172A]">
              {filteredConsultations.length}
            </strong>{' '}
            of {consultations.length} records
          </span>
        </div>

        {/* Search & Filters (hidden on print) */}
        <div className="space-y-3 no-print">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORY_TABS.map((category) => {
              const active = categoryFilter === category
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setCategoryFilter(category)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#2563EB] text-white shadow-xs'
                      : 'bg-slate-50 border border-slate-200 text-slate-600 hover:border-[#BFDBFE] hover:text-[#1D4ED8]'
                  }`}
                >
                  {category}
                </button>
              )
            })}
          </div>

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
                placeholder="Search by diagnosis or doctor name..."
                aria-label="Search medical history"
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
              <label htmlFor="history-date-filter" className="sr-only">
                Filter by visit date
              </label>
              <input
                id="history-date-filter"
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
        </div>

        {/* Timeline Items or Empty State */}
        {filteredConsultations.length === 0 ? (
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-8 text-center">
            <ClipboardList
              className="w-8 h-8 text-slate-400 mx-auto mb-2"
              aria-hidden="true"
            />
            <p className="text-sm font-semibold text-[#0F172A]">
              No medical records match your filters
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search keywords, date, or record category.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer no-print"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Clear All Filters
              </button>
            )}
          </div>
        ) : (
          <ol className="relative border-l-2 border-[#BFDBFE] ml-3 sm:ml-4 space-y-5 pl-6 sm:pl-7">
            {filteredConsultations.map((record) => (
              <li key={record.id} className="relative">
                {/* Timeline Dot */}
                <span
                  className="absolute -left-[33px] sm:-left-[37px] top-4 w-4 h-4 rounded-full bg-white border-[3px] border-[#2563EB] ring-4 ring-[#EFF6FF]"
                  aria-hidden="true"
                />

                <article className="rounded-2xl border border-slate-200/80 hover:border-[#BFDBFE] bg-white hover:bg-[#EFF6FF]/20 transition-all p-4 sm:p-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                          <Calendar
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                          {record.visit_date}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            CATEGORY_BADGES[record.category] ||
                            'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {record.category}
                        </span>
                      </div>

                      <h4 className="mt-1.5 text-base font-bold text-[#0F172A]">
                        {record.diagnosis}
                      </h4>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {record.doctor_name} •{' '}
                        <span className="text-[#0F766E] font-medium">
                          {record.specialization}
                        </span>
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedRecord(record)}
                      className="self-start inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer no-print"
                    >
                      <Eye
                        className="w-3.5 h-3.5 text-[#2563EB]"
                        aria-hidden="true"
                      />
                      View Details
                    </button>
                  </div>

                  <p className="mt-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {record.treatment_summary}
                  </p>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Hospital
                        className="w-3.5 h-3.5 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      {record.hospital}
                    </span>

                    {record.prescription_ref && (
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-0.5 rounded-full">
                        <FileText className="w-3 h-3" aria-hidden="true" />
                        {record.prescription_ref}
                      </span>
                    )}
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* Print Footer Disclaimer */}
      <p className="hidden print:block text-[11px] text-center text-slate-500 pt-4 border-t border-dashed border-slate-300">
        SAMPLE / DEMO MEDICAL HISTORY — Generated from mock frontend data for
        MediConnect preview. Not an official medical record.
      </p>

      {/* Consultation Record Details Modal */}
      <AnimatePresence>
        {selectedRecord && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-detail-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4 no-print"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRecord(null)}
              className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
            >
              <div className="bg-gradient-to-r from-[#2563EB] to-[#0F766E] p-5 text-white flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-100">
                    {selectedRecord.category} • {selectedRecord.visit_date}
                  </p>
                  <h3
                    id="record-detail-modal-title"
                    className="mt-1 text-lg font-bold"
                  >
                    {selectedRecord.diagnosis}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedRecord(null)}
                  aria-label="Close record details"
                  className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="font-semibold text-slate-500 uppercase text-[11px]">
                      Physician
                    </p>
                    <p className="mt-1 font-bold text-[#0F172A]">
                      {selectedRecord.doctor_name}
                    </p>
                    <p className="text-[#0F766E] font-medium">
                      {selectedRecord.specialization}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="font-semibold text-slate-500 uppercase text-[11px]">
                      Facility
                    </p>
                    <p className="mt-1 font-semibold text-[#0F172A]">
                      {selectedRecord.hospital}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                    Treatment Summary
                  </p>
                  <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {selectedRecord.treatment_summary}
                  </p>
                </div>

                {selectedRecord.doctor_notes && (
                  <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE]/80 p-3.5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#1D4ED8]">
                      Doctor Notes
                    </p>
                    <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                      {selectedRecord.doctor_notes}
                    </p>
                  </div>
                )}

                {selectedRecord.prescription_ref && (
                  <div className="flex items-center justify-between gap-3 rounded-xl bg-[#CCFBF1]/35 border border-[#0F766E]/20 p-3.5">
                    <div className="text-xs">
                      <p className="text-[11px] font-semibold uppercase text-[#0F766E]">
                        Related Prescription
                      </p>
                      <p className="font-mono font-bold text-[#0F172A] mt-0.5">
                        {selectedRecord.prescription_ref}
                      </p>
                    </div>
                    <Link
                      to="/patient/prescriptions"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold transition-colors shrink-0"
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                      Open Prescriptions
                    </Link>
                  </div>
                )}

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(null)}
                    className="px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default MedicalHistory
