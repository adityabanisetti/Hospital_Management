import { useMemo, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Globe2,
  GraduationCap,
  Loader2,
  MapPin,
  RotateCcw,
  Search,
  Star,
  Stethoscope,
  X,
} from 'lucide-react'
import DoctorCard from '../components/DoctorCard'
import {
  DOCTOR_SPECIALIZATIONS,
  MOCK_DOCTORS,
} from '../data/mockPatientData'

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

function generateBookingRef() {
  const code = Math.floor(1000 + Math.random() * 9000)
  return `MC-${new Date().getFullYear()}-${code}`
}

function getDoctorInitials(name) {
  if (!name) return 'DR'
  const cleaned = name.replace(/^Dr\.?\s+/i, '').trim()
  const parts = cleaned.split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function BookAppointment() {
  const { addAppointment } = useOutletContext() || {}

  // Filters
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSpecialization, setSelectedSpecialization] = useState(
    'All Specializations'
  )

  // Modals & booking flow
  const [profileDoctor, setProfileDoctor] = useState(null)
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const [selectedDate, setSelectedDate] = useState('')
  const [selectedTime, setSelectedTime] = useState('')
  const [visitReason, setVisitReason] = useState('')
  const [validationError, setValidationError] = useState('')
  const [isConfirming, setIsConfirming] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  const todayIso = useMemo(() => getTodayIso(), [])

  const filteredDoctors = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    return MOCK_DOCTORS.filter((doctor) => {
      const matchesSpec =
        selectedSpecialization === 'All Specializations' ||
        doctor.specialization === selectedSpecialization
      const matchesQuery =
        !query ||
        doctor.name.toLowerCase().includes(query) ||
        doctor.specialization.toLowerCase().includes(query) ||
        doctor.department.toLowerCase().includes(query)
      return matchesSpec && matchesQuery
    })
  }, [searchTerm, selectedSpecialization])

  const hasActiveFilters =
    Boolean(searchTerm.trim()) ||
    selectedSpecialization !== 'All Specializations'

  const handleClearFilters = () => {
    setSearchTerm('')
    setSelectedSpecialization('All Specializations')
  }

  const handleStartBooking = (doctor) => {
    setProfileDoctor(null)
    setSelectedDoctor(doctor)
    setSelectedTime('')
    setValidationError('')
    setConfirmation(null)
  }

  const handleChangeDoctor = () => {
    setSelectedDoctor(null)
    setSelectedTime('')
    setValidationError('')
  }

  const handleDateChange = (event) => {
    setSelectedDate(event.target.value)
    setSelectedTime('')
    setValidationError('')
  }

  // Deterministic mock unavailable slot so patients see realistic slot states
  const isSlotUnavailable = (slotIndex) => {
    if (!selectedDate || !selectedDoctor) return false
    const dayNum = Number(selectedDate.split('-')[2] || 0)
    return (
      (dayNum + slotIndex + selectedDoctor.name.length) % 5 === 0
    )
  }

  const handleConfirmBooking = (event) => {
    event.preventDefault()

    if (!selectedDoctor) {
      setValidationError('Please select a doctor to continue.')
      return
    }
    if (!selectedDate) {
      setValidationError('Please choose a preferred appointment date.')
      return
    }
    if (!selectedTime) {
      setValidationError('Please select an available time slot.')
      return
    }

    setValidationError('')
    setIsConfirming(true)

    setTimeout(() => {
      const bookingRef = generateBookingRef()
      const displayDate = formatDisplayDate(selectedDate)

      const newAppointment = {
        id: bookingRef,
        booking_ref: bookingRef,
        doctor_name: selectedDoctor.name,
        specialization: selectedDoctor.specialization,
        department: selectedDoctor.department,
        appointment_date: displayDate,
        appointment_time: selectedTime,
        status: 'confirmed',
        location: selectedDoctor.location,
        consultation_fee: selectedDoctor.consultation_fee,
        reason:
          visitReason.trim() ||
          `Consultation with ${selectedDoctor.name} (${selectedDoctor.specialization}).`,
      }

      if (addAppointment) {
        addAppointment(newAppointment)
      }

      setConfirmation(newAppointment)
      setIsConfirming(false)
    }, 450)
  }

  const handleBookAnother = () => {
    setConfirmation(null)
    setSelectedDoctor(null)
    setSelectedDate('')
    setSelectedTime('')
    setVisitReason('')
    setValidationError('')
  }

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
            Book an Appointment
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Find a specialist, choose your preferred date and time slot, and
            confirm your visit in seconds.
          </p>
        </div>

        <Link
          to="/patient/dashboard"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/60 text-sm font-semibold text-[#0F172A] transition-colors self-start sm:self-auto"
        >
          <ArrowLeft className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
          Back to Dashboard
        </Link>
      </div>

      {/* Confirmation View */}
      {confirmation ? (
        <motion.section
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-10 max-w-2xl mx-auto text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#CCFBF1]/80 text-[#0F766E] flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
          </div>

          <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-semibold">
            Mock Reference: {confirmation.booking_ref}
          </span>

          <h3 className="mt-3 text-xl sm:text-2xl font-bold text-[#0F172A]">
            Appointment Confirmed!
          </h3>
          <p className="mt-1.5 text-sm text-slate-500 max-w-md mx-auto">
            Your booking has been added to your current session dashboard. Note:
            this is a frontend demo booking and is not saved to a real database.
          </p>

          <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200/80 p-5 text-left grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Doctor
              </p>
              <p className="mt-0.5 font-semibold text-[#0F172A]">
                {confirmation.doctor_name}
              </p>
              <p className="text-xs text-[#0F766E]">
                {confirmation.specialization}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Schedule
              </p>
              <p className="mt-0.5 font-semibold text-[#0F172A]">
                {confirmation.appointment_date}
              </p>
              <p className="text-xs text-slate-600">
                {confirmation.appointment_time}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Location
              </p>
              <p className="mt-0.5 font-medium text-[#0F172A]">
                {confirmation.location}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                Consultation Fee
              </p>
              <p className="mt-0.5 font-bold text-[#0F172A]">
                ₹{confirmation.consultation_fee}
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/patient/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm transition-colors"
            >
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
              View on Dashboard
            </Link>
            <button
              type="button"
              onClick={handleBookAnother}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#0F172A] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Book Another
            </button>
          </div>
        </motion.section>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Left: Search, Filters & Doctor Listing */}
          <div
            className={`${
              selectedDoctor ? 'xl:col-span-7' : 'xl:col-span-12'
            } space-y-5`}
          >
            {/* Search & Specialization Filter Card */}
            <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-4 sm:p-5">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                {/* Search Input */}
                <div className="md:col-span-7 relative flex items-center">
                  <Search
                    className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by doctor name or specialization..."
                    aria-label="Search doctors"
                    className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={() => setSearchTerm('')}
                      aria-label="Clear search text"
                      className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Specialization Select */}
                <div className="md:col-span-3">
                  <label htmlFor="specialization-filter" className="sr-only">
                    Filter by specialization
                  </label>
                  <select
                    id="specialization-filter"
                    value={selectedSpecialization}
                    onChange={(e) => setSelectedSpecialization(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all cursor-pointer"
                  >
                    {DOCTOR_SPECIALIZATIONS.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Clear Filters */}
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

              <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                <span>
                  Showing{' '}
                  <strong className="font-semibold text-[#0F172A]">
                    {filteredDoctors.length}
                  </strong>{' '}
                  {filteredDoctors.length === 1 ? 'doctor' : 'doctors'}
                  {selectedSpecialization !== 'All Specializations'
                    ? ` in ${selectedSpecialization}`
                    : ''}
                </span>
                <span className="hidden sm:inline text-[#0F766E] font-medium">
                  Demo availability data
                </span>
              </div>
            </section>

            {/* Doctor Grid or Empty State */}
            {filteredDoctors.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center mx-auto mb-3">
                  <Stethoscope className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[#0F172A]">
                  No matching doctors found
                </h3>
                <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
                  Try adjusting your search keywords or selecting a different
                  specialization.
                </p>
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div
                className={`grid grid-cols-1 md:grid-cols-2 ${
                  selectedDoctor ? '' : 'xl:grid-cols-3'
                } gap-4 sm:gap-5`}
              >
                {filteredDoctors.map((doctor) => (
                  <DoctorCard
                    key={doctor.id}
                    doctor={doctor}
                    isSelected={selectedDoctor?.id === doctor.id}
                    onViewProfile={setProfileDoctor}
                    onBook={handleStartBooking}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right: Sticky Booking Panel */}
          <AnimatePresence>
            {selectedDoctor && (
              <motion.aside
                key="booking-panel"
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 16 }}
                transition={{ duration: 0.22 }}
                className="xl:col-span-5 xl:sticky xl:top-24 bg-white rounded-2xl border border-[#BFDBFE] shadow-sm overflow-hidden"
              >
                {/* Selected Doctor Header */}
                <div className="bg-gradient-to-r from-[#2563EB] to-[#0F766E] p-5 text-white">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-12 h-12 rounded-xl bg-white/15 border border-white/25 font-bold text-base flex items-center justify-center shrink-0">
                        {getDoctorInitials(selectedDoctor.name)}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-100">
                          Selected Doctor
                        </p>
                        <h3 className="text-base font-bold truncate">
                          {selectedDoctor.name}
                        </h3>
                        <p className="text-xs text-teal-100 truncate">
                          {selectedDoctor.specialization} •{' '}
                          {selectedDoctor.experience}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleChangeDoctor}
                      aria-label="Close booking panel"
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleChangeDoctor}
                    className="mt-3 text-xs font-semibold text-white/90 hover:text-white underline cursor-pointer"
                  >
                    Change Doctor
                  </button>
                </div>

                {/* Booking Form */}
                <form
                  onSubmit={handleConfirmBooking}
                  noValidate
                  className="p-5 space-y-5"
                >
                  {/* Date Picker */}
                  <div>
                    <label
                      htmlFor="appointment-date"
                      className="flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] mb-1.5"
                    >
                      <Calendar
                        className="w-4 h-4 text-[#2563EB]"
                        aria-hidden="true"
                      />
                      Select Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="appointment-date"
                      type="date"
                      min={todayIso}
                      value={selectedDate}
                      onChange={handleDateChange}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                    />
                  </div>

                  {/* Time Slots */}
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-[#0F172A] mb-2">
                      <Clock
                        className="w-4 h-4 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      Available Time Slots{' '}
                      <span className="text-rose-500">*</span>
                    </p>

                    {!selectedDate ? (
                      <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-3">
                        Pick a date above to view available time slots for{' '}
                        <span className="font-medium text-[#0F172A]">
                          {selectedDoctor.name}
                        </span>
                        .
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {selectedDoctor.time_slots.map((slot, index) => {
                          const unavailable = isSlotUnavailable(index)
                          const active = selectedTime === slot

                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={unavailable}
                              onClick={() => {
                                setSelectedTime(slot)
                                setValidationError('')
                              }}
                              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                                unavailable
                                  ? 'bg-slate-100 text-slate-400 border-slate-200 line-through cursor-not-allowed'
                                  : active
                                    ? 'bg-[#2563EB] text-white border-[#2563EB] shadow-xs cursor-pointer'
                                    : 'bg-white text-[#0F172A] border-slate-200 hover:border-[#2563EB] hover:bg-[#EFF6FF]/60 cursor-pointer'
                              }`}
                            >
                              {slot}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  {/* Reason for Visit (Optional) */}
                  <div>
                    <label
                      htmlFor="visit-reason"
                      className="block text-sm font-semibold text-[#0F172A] mb-1.5"
                    >
                      Reason for Visit{' '}
                      <span className="text-xs font-normal text-slate-500">
                        (Optional)
                      </span>
                    </label>
                    <textarea
                      id="visit-reason"
                      rows={2}
                      value={visitReason}
                      onChange={(e) => setVisitReason(e.target.value)}
                      placeholder="Briefly describe symptoms or follow-up reason"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 resize-none"
                    />
                  </div>

                  {/* Booking Summary */}
                  <div className="rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE]/80 p-4 space-y-2 text-xs">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#1D4ED8]">
                      Booking Summary
                    </p>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">Doctor</span>
                      <span className="font-semibold text-[#0F172A] text-right">
                        {selectedDoctor.name}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">Date</span>
                      <span className="font-semibold text-[#0F172A]">
                        {selectedDate ? formatDisplayDate(selectedDate) : '—'}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-slate-600">Time</span>
                      <span className="font-semibold text-[#0F172A]">
                        {selectedTime || '—'}
                      </span>
                    </div>
                    <div className="pt-2 border-t border-[#BFDBFE]/70 flex justify-between gap-2 text-sm">
                      <span className="font-semibold text-[#0F172A]">
                        Consultation Fee
                      </span>
                      <span className="font-bold text-[#0F766E]">
                        ₹{selectedDoctor.consultation_fee}
                      </span>
                    </div>
                  </div>

                  {/* Validation Error */}
                  {validationError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2 text-xs font-medium text-rose-700"
                    >
                      <AlertCircle
                        className="w-4 h-4 shrink-0 mt-0.5 text-rose-600"
                        aria-hidden="true"
                      />
                      <span>{validationError}</span>
                    </div>
                  )}

                  {/* Confirm Button */}
                  <button
                    type="submit"
                    disabled={isConfirming}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#0F766E] hover:opacity-95 disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-opacity cursor-pointer"
                  >
                    {isConfirming ? (
                      <>
                        <Loader2
                          className="w-4 h-4 animate-spin"
                          aria-hidden="true"
                        />
                        Confirming Booking...
                      </>
                    ) : (
                      <>
                        <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                        Confirm Appointment
                      </>
                    )}
                  </button>
                </form>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Doctor Profile Modal */}
      <AnimatePresence>
        {profileDoctor && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="doctor-profile-modal-title"
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setProfileDoctor(null)}
              className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.18 }}
              className="relative z-10 w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden"
            >
              <div
                className={`bg-gradient-to-r ${
                  profileDoctor.avatar_gradient || 'from-[#2563EB] to-[#0F766E]'
                } p-6 text-white flex items-start justify-between gap-4`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="w-16 h-16 rounded-2xl bg-white/15 border border-white/25 font-bold text-xl flex items-center justify-center shrink-0">
                    {getDoctorInitials(profileDoctor.name)}
                  </span>
                  <div className="min-w-0">
                    <h3
                      id="doctor-profile-modal-title"
                      className="text-lg font-bold truncate"
                    >
                      {profileDoctor.name}
                    </h3>
                    <p className="text-sm text-blue-100">
                      {profileDoctor.specialization}
                    </p>
                    <p className="text-xs text-white/80 mt-0.5 flex items-center gap-1">
                      <Star
                        className="w-3.5 h-3.5 fill-amber-300 text-amber-300"
                        aria-hidden="true"
                      />
                      {profileDoctor.rating} rating • {profileDoctor.experience}{' '}
                      experience
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setProfileDoctor(null)}
                  aria-label="Close doctor profile"
                  className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="p-6 space-y-4 text-sm">
                <p className="text-slate-600 leading-relaxed">
                  {profileDoctor.bio}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 p-3 flex items-start gap-2.5">
                    <GraduationCap
                      className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-slate-500">
                        Qualifications
                      </p>
                      <p className="text-[#0F172A] font-medium mt-0.5">
                        {profileDoctor.qualifications}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3 flex items-start gap-2.5">
                    <Globe2
                      className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-slate-500">Languages</p>
                      <p className="text-[#0F172A] font-medium mt-0.5">
                        {profileDoctor.languages}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3 flex items-start gap-2.5">
                    <MapPin
                      className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-slate-500">Location</p>
                      <p className="text-[#0F172A] font-medium mt-0.5">
                        {profileDoctor.location}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#EFF6FF]/70 p-3 flex items-start gap-2.5">
                    <Calendar
                      className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-slate-500">
                        Consultation Fee
                      </p>
                      <p className="text-[#0F172A] font-bold mt-0.5">
                        ₹{profileDoctor.consultation_fee}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStartBooking(profileDoctor)}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <CalendarCheck className="w-4 h-4" aria-hidden="true" />
                    Book Appointment
                  </button>
                  <button
                    type="button"
                    onClick={() => setProfileDoctor(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#0F172A] transition-colors cursor-pointer"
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

export default BookAppointment
