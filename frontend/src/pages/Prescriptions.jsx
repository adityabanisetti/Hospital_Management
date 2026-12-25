import { useMemo, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Archive,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  FileText,
  Pill,
  Printer,
  RotateCcw,
  Search,
  Stethoscope,
  UserCircle,
  X,
} from 'lucide-react'
import { MOCK_PATIENT_PROFILE } from '../data/mockPatientData'

const STATUS_TABS = [
  { id: 'all', label: 'All' },
  { id: 'active', label: 'Active' },
  { id: 'archived', label: 'Archived' },
]

const STATUS_STYLES = {
  active: 'bg-[#CCFBF1]/80 text-[#0F766E]',
  archived: 'bg-slate-100 text-slate-600',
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

function isRecentPrescription(dateValue) {
  const parsed = new Date(dateValue)
  if (Number.isNaN(parsed.getTime())) return false
  const now = new Date()
  const diffDays = (now.getTime() - parsed.getTime()) / (1000 * 60 * 60 * 24)
  return diffDays >= -1 && diffDays <= 30
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function downloadPrintablePrescription(rx, patientInfo) {
  const medicines = Array.isArray(rx.medicines) ? rx.medicines : []
  const medicineRows = medicines
    .map(
      (med) => `
      <tr>
        <td><strong>${escapeHtml(med.name)}</strong></td>
        <td>${escapeHtml(med.dosage)}</td>
        <td>${escapeHtml(med.frequency)}</td>
        <td>${escapeHtml(med.duration)}</td>
        <td>${escapeHtml(med.instructions || '—')}</td>
      </tr>`
    )
    .join('')

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>MediConnect Prescription - ${escapeHtml(rx.prescription_id || rx.id)}</title>
  <style>
    body { font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0F172A; margin: 0; padding: 32px; background: #F8FAFC; }
    .sheet { max-width: 820px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px; padding: 32px; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #2563EB; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 800; color: #0F172A; }
    .brand span { color: #2563EB; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; text-transform: uppercase; background: #CCFBF1; color: #0F766E; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
    .box { background: #F8FAFC; border: 1px solid #E2E8F0; border-radius: 10px; padding: 14px; font-size: 13px; }
    .label { font-size: 11px; text-transform: uppercase; color: #64748B; font-weight: 700; margin-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 13px; }
    th { text-align: left; background: #EFF6FF; color: #1D4ED8; padding: 10px; border-bottom: 1px solid #BFDBFE; font-size: 12px; }
    td { padding: 10px; border-bottom: 1px solid #E2E8F0; vertical-align: top; }
    .notes { background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 10px; padding: 14px; margin-top: 20px; font-size: 13px; }
    .disclaimer { margin-top: 24px; padding-top: 12px; border-top: 1px dashed #CBD5E1; font-size: 11px; color: #64748B; text-align: center; }
    @media print { body { background: #FFFFFF; padding: 0; } .sheet { border: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">Medi<span>Connect</span> Hospital Portal</div>
        <div style="font-size:12px;color:#64748B;margin-top:4px;">Digital Prescription Document</div>
      </div>
      <div style="text-align:right;">
        <div style="font-family:monospace;font-size:13px;font-weight:700;">${escapeHtml(rx.prescription_id || rx.id)}</div>
        <div style="font-size:12px;color:#64748B;margin:4px 0;">Issued: ${escapeHtml(rx.prescribed_date)}</div>
        <span class="badge">${escapeHtml(rx.status || 'active')}</span>
      </div>
    </div>

    <div class="grid">
      <div class="box">
        <div class="label">Patient Information</div>
        <div><strong>${escapeHtml(patientInfo.full_name)}</strong></div>
        <div>${escapeHtml(patientInfo.email)}</div>
        <div>Phone: ${escapeHtml(patientInfo.phone || 'Not provided')}</div>
      </div>
      <div class="box">
        <div class="label">Prescribing Doctor</div>
        <div><strong>${escapeHtml(rx.doctor_name)}</strong></div>
        <div style="color:#0F766E;font-weight:600;">${escapeHtml(rx.specialization || '')}</div>
        <div>${escapeHtml(rx.doctor_qualifications || '')}</div>
      </div>
    </div>

    <div class="box" style="margin-bottom:20px;">
      <div class="label">Diagnosis</div>
      <div style="font-weight:600;">${escapeHtml(rx.diagnosis || rx.title)}</div>
    </div>

    <div class="label">Prescribed Medicines</div>
    <table>
      <thead>
        <tr>
          <th>Medicine</th>
          <th>Dosage</th>
          <th>Frequency</th>
          <th>Duration</th>
          <th>Instructions</th>
        </tr>
      </thead>
      <tbody>
        ${medicineRows || '<tr><td colspan="5">No medicines listed.</td></tr>'}
      </tbody>
    </table>

    ${
      rx.notes
        ? `<div class="notes"><div class="label" style="color:#1D4ED8;">Doctor's Notes</div><div>${escapeHtml(rx.notes)}</div></div>`
        : ''
    }

    <div class="disclaimer">
      SAMPLE / DEMO PRESCRIPTION — Generated locally for MediConnect frontend preview. Not a valid medical prescription and not stored in a real database.
    </div>
  </div>
</body>
</html>`

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${rx.prescription_id || rx.id}-MediConnect-Prescription.html`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function Prescriptions() {
  const { patient, prescriptions = [] } = useOutletContext() || {}
  const activePatient = patient || MOCK_PATIENT_PROFILE

  // Filters
  const [statusFilter, setStatusFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [dateFilter, setDateFilter] = useState('')

  // Detail modal
  const [selectedRx, setSelectedRx] = useState(null)

  // Live summary counts derived from prescriptions array
  const summaryCounts = useMemo(() => {
    let recent = 0
    let active = 0
    let archived = 0

    for (const rx of prescriptions) {
      const status = String(rx.status || 'active').toLowerCase()
      if (status === 'archived') archived += 1
      else active += 1
      if (isRecentPrescription(rx.prescribed_date)) recent += 1
    }

    return {
      total: prescriptions.length,
      recent,
      active,
      archived,
    }
  }, [prescriptions])

  const filteredPrescriptions = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()

    return prescriptions.filter((rx) => {
      const status = String(rx.status || 'active').toLowerCase()
      if (statusFilter !== 'all' && status !== statusFilter) return false

      if (query) {
        const haystacks = [
          rx.prescription_id,
          rx.id,
          rx.doctor_name,
          rx.specialization,
          rx.diagnosis,
          rx.title,
        ]
        const matched = haystacks.some((val) =>
          String(val || '').toLowerCase().includes(query)
        )
        if (!matched) return false
      }

      if (dateFilter) {
        if (toComparableDateKey(rx.prescribed_date) !== dateFilter) return false
      }

      return true
    })
  }, [prescriptions, statusFilter, searchTerm, dateFilter])

  const hasActiveFilters =
    statusFilter !== 'all' || Boolean(searchTerm.trim()) || Boolean(dateFilter)

  const handleClearFilters = () => {
    setStatusFilter('all')
    setSearchTerm('')
    setDateFilter('')
  }

  const handlePrint = () => {
    window.print()
  }

  const summaryCards = [
    {
      label: 'Total Prescriptions',
      value: summaryCounts.total,
      subtitle: 'All digital records',
      icon: FileText,
      accentBg: 'bg-[#EFF6FF]',
      accentText: 'text-[#2563EB]',
    },
    {
      label: 'Recent Prescriptions',
      value: summaryCounts.recent,
      subtitle: 'Issued in last 30 days',
      icon: Clock,
      accentBg: 'bg-[#DBEAFE]',
      accentText: 'text-[#1D4ED8]',
    },
    {
      label: 'Active Prescriptions',
      value: summaryCounts.active,
      subtitle: 'Currently ongoing',
      icon: CheckCircle2,
      accentBg: 'bg-[#CCFBF1]/70',
      accentText: 'text-[#0F766E]',
    },
    {
      label: 'Archived Prescriptions',
      value: summaryCounts.archived,
      subtitle: 'Completed courses',
      icon: Archive,
      accentBg: 'bg-slate-100',
      accentText: 'text-slate-600',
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
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
            My Prescriptions
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Review digital prescriptions, view medication schedules, print, or
            download sample copies.
          </p>
        </div>
        <span className="self-start sm:self-auto inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[11px] font-semibold text-[#1D4ED8]">
          Sample / Demo Data Only
        </span>
      </div>

      {/* 4 Dynamic Summary Cards */}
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

      {/* Search & Filters */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5 space-y-4">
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
                    ? 'bg-[#0F766E] text-white shadow-xs'
                    : 'bg-slate-50 border border-slate-200 text-slate-600 hover:border-[#99F6E4] hover:text-[#0F766E]'
                }`}
              >
                {tab.label}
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
              placeholder="Search by doctor name, prescription ID, or diagnosis..."
              aria-label="Search prescriptions"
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
            <label htmlFor="prescription-date-filter" className="sr-only">
              Filter by issue date
            </label>
            <input
              id="prescription-date-filter"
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

      {/* Prescription Listing */}
      {filteredPrescriptions.length === 0 ? (
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-10 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#CCFBF1]/60 text-[#0F766E] flex items-center justify-center mx-auto mb-3">
            <FileText className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-[#0F172A]">
            No prescriptions match your filters
          </h3>
          <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
            Try clearing your search term, date, or status filter to view all
            available prescriptions.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Clear All Filters
            </button>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {filteredPrescriptions.map((rx) => {
            const statusKey = String(rx.status || 'active').toLowerCase()
            const badgeClass =
              STATUS_STYLES[statusKey] || 'bg-slate-100 text-slate-600'
            const medCount = Array.isArray(rx.medicines)
              ? rx.medicines.length
              : 1

            return (
              <motion.article
                key={rx.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="bg-white rounded-2xl border border-slate-200/80 hover:border-[#99F6E4] shadow-xs hover:shadow-md transition-all p-5 flex flex-col"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#CCFBF1]/80 text-[#0F766E] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono font-semibold text-[#2563EB]">
                        {rx.prescription_id || rx.id}
                      </p>
                      <h3 className="text-base font-bold text-[#0F172A] truncate">
                        {rx.diagnosis || rx.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5 truncate">
                        {rx.doctor_name} •{' '}
                        <span className="text-[#0F766E] font-medium">
                          {rx.specialization}
                        </span>
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize shrink-0 ${badgeClass}`}
                  >
                    {rx.status || 'Active'}
                  </span>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-600">
                    <Calendar
                      className="w-3.5 h-3.5 text-[#2563EB] shrink-0"
                      aria-hidden="true"
                    />
                    <span>Issued: {rx.prescribed_date}</span>
                  </div>
                  <div className="flex items-center justify-end gap-1.5 text-slate-600">
                    <Pill
                      className="w-3.5 h-3.5 text-[#0F766E] shrink-0"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="text-[#0F172A]">{medCount}</strong>{' '}
                      {medCount === 1 ? 'medicine' : 'medicines'}
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-500 truncate">
                    {rx.title || rx.medication}
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedRx(rx)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold shadow-xs transition-colors shrink-0 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    View Details
                  </button>
                </div>
              </motion.article>
            )
          })}
        </div>
      )}

      {/* Printable Prescription Detail Modal */}
      <AnimatePresence>
        {selectedRx && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="rx-detail-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedRx(null)}
              className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-xs no-print"
            />
            <motion.div
              id="printable-prescription"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-slate-200 bg-gradient-to-r from-[#2563EB] to-[#0F766E] text-white flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-blue-100">
                    MediConnect Digital Prescription
                  </p>
                  <h3
                    id="rx-detail-modal-title"
                    className="mt-1 text-xl font-bold"
                  >
                    {selectedRx.diagnosis || selectedRx.title}
                  </h3>
                  <p className="mt-1 text-xs text-teal-100 font-mono">
                    {selectedRx.prescription_id || selectedRx.id} • Issued{' '}
                    {selectedRx.prescribed_date}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedRx(null)}
                  aria-label="Close prescription details"
                  className="p-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-white cursor-pointer no-print"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5">
                {/* Sample Data Notice */}
                <div className="rounded-xl bg-amber-50 border border-amber-200/80 px-4 py-2.5 text-xs text-amber-800 font-medium">
                  Sample / Demo Prescription — Displayed using mock frontend
                  data for preview purposes. Not stored in a real database.
                </div>

                {/* Patient & Doctor Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 text-xs space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                      <UserCircle
                        className="w-3.5 h-3.5 text-[#2563EB]"
                        aria-hidden="true"
                      />
                      Patient Information
                    </p>
                    <p className="text-sm font-bold text-[#0F172A] pt-1">
                      {activePatient.full_name}
                    </p>
                    <p className="text-slate-600">{activePatient.email}</p>
                    <p className="text-slate-600">
                      Phone: {activePatient.phone || 'Not provided'}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 text-xs space-y-1">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500 flex items-center gap-1.5">
                      <Stethoscope
                        className="w-3.5 h-3.5 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      Doctor Information
                    </p>
                    <p className="text-sm font-bold text-[#0F172A] pt-1">
                      {selectedRx.doctor_name}
                    </p>
                    <p className="text-[#0F766E] font-semibold">
                      {selectedRx.specialization}
                    </p>
                    {selectedRx.doctor_qualifications && (
                      <p className="text-slate-600">
                        {selectedRx.doctor_qualifications}
                      </p>
                    )}
                  </div>
                </div>

                {/* Medicines Table */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2.5 flex items-center gap-1.5">
                    <Pill
                      className="w-3.5 h-3.5 text-[#2563EB]"
                      aria-hidden="true"
                    />
                    Prescribed Medicines
                  </h4>

                  <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-[#EFF6FF] text-[#1D4ED8]">
                        <tr>
                          <th className="px-3.5 py-2.5 font-semibold">
                            Medicine
                          </th>
                          <th className="px-3.5 py-2.5 font-semibold">
                            Dosage
                          </th>
                          <th className="px-3.5 py-2.5 font-semibold">
                            Frequency
                          </th>
                          <th className="px-3.5 py-2.5 font-semibold">
                            Duration
                          </th>
                          <th className="px-3.5 py-2.5 font-semibold">
                            Instructions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {(selectedRx.medicines || []).map((med, idx) => (
                          <tr key={`${med.name}-${idx}`} className="bg-white">
                            <td className="px-3.5 py-3 font-semibold text-[#0F172A]">
                              {med.name}
                            </td>
                            <td className="px-3.5 py-3 text-slate-700">
                              {med.dosage}
                            </td>
                            <td className="px-3.5 py-3 text-slate-700">
                              {med.frequency}
                            </td>
                            <td className="px-3.5 py-3 text-slate-700">
                              {med.duration}
                            </td>
                            <td className="px-3.5 py-3 text-slate-600">
                              {med.instructions || '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Doctor's Notes */}
                {selectedRx.notes && (
                  <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE]/80 p-4">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#1D4ED8]">
                      Doctor&apos;s Notes
                    </p>
                    <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {selectedRx.notes}
                    </p>
                  </div>
                )}
              </div>

              {/* Modal Actions (hidden in print) */}
              <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/70 flex flex-wrap items-center justify-end gap-2.5 no-print">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60 text-xs font-semibold text-[#0F172A] transition-colors cursor-pointer"
                >
                  <Printer
                    className="w-3.5 h-3.5 text-[#2563EB]"
                    aria-hidden="true"
                  />
                  Print Prescription
                </button>

                <button
                  type="button"
                  onClick={() =>
                    downloadPrintablePrescription(selectedRx, activePatient)
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  Download Document
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedRx(null)}
                  className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

export default Prescriptions
