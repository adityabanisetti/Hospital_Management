import { useRef, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Trash2,
  UserCircle,
  Users,
  X,
} from 'lucide-react'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_AVATAR_BYTES = 2 * 1024 * 1024 // 2 MB

function getInitials(fullName) {
  if (!fullName) return 'P'
  const parts = fullName.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function buildDraftFromPatient(patient) {
  return {
    full_name: patient?.full_name || '',
    email: patient?.email || '',
    phone: patient?.phone || '',
    date_of_birth: patient?.date_of_birth || '',
    gender: patient?.gender || '',
    avatar_url: patient?.avatar_url || '',
    address: patient?.address || '',
    city: patient?.city || '',
    state: patient?.state || '',
    postal_code: patient?.postal_code || '',
    emergency_contact_name: patient?.emergency_contact_name || '',
    emergency_contact_relation: patient?.emergency_contact_relation || '',
    emergency_contact_phone: patient?.emergency_contact_phone || '',
  }
}

function validateProfile(values) {
  const errors = {}
  if (!values.full_name.trim() || values.full_name.trim().length < 2) {
    errors.full_name = 'Full name must be at least 2 characters.'
  }
  if (!values.email.trim()) {
    errors.email = 'Email address is required.'
  } else if (!emailRegex.test(values.email.trim())) {
    errors.email = 'Enter a valid email address.'
  }
  if (values.phone && values.phone.trim().length < 7) {
    errors.phone = 'Enter a valid phone number.'
  }
  if (
    values.emergency_contact_phone &&
    values.emergency_contact_phone.trim().length < 7
  ) {
    errors.emergency_contact_phone = 'Enter a valid emergency phone number.'
  }
  return errors
}

function PatientProfile() {
  const { patient, updatePatient } = useOutletContext() || {}
  const fileInputRef = useRef(null)

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState(() => buildDraftFromPatient(patient))
  const [errors, setErrors] = useState({})
  const [notice, setNotice] = useState(null)

  const handleStartEdit = () => {
    setFormData(buildDraftFromPatient(patient))
    setErrors({})
    setNotice(null)
    setIsEditing(true)
  }

  const handleCancelEdit = () => {
    setFormData(buildDraftFromPatient(patient))
    setErrors({})
    setIsEditing(false)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    setNotice(null)
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
  }

  const handleAvatarSelected = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setNotice({
        type: 'error',
        message: 'Please select a valid image file (PNG, JPG, or WebP).',
      })
      return
    }
    if (file.size > MAX_AVATAR_BYTES) {
      setNotice({
        type: 'error',
        message: 'Profile photo must be smaller than 2 MB.',
      })
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : ''
      if (isEditing) {
        setFormData((prev) => ({ ...prev, avatar_url: result }))
      } else if (updatePatient) {
        updatePatient({ avatar_url: result })
        setNotice({
          type: 'success',
          message:
            'Profile photo preview updated for this browser session (demo mode).',
        })
      }
    }
    reader.readAsDataURL(file)
    event.target.value = ''
  }

  const handleRemoveAvatar = () => {
    if (isEditing) {
      setFormData((prev) => ({ ...prev, avatar_url: '' }))
    } else if (updatePatient) {
      updatePatient({ avatar_url: '' })
      setNotice({
        type: 'success',
        message: 'Profile photo removed.',
      })
    }
  }

  const handleSave = (event) => {
    event.preventDefault()
    const validationErrors = validateProfile(formData)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      setNotice({
        type: 'error',
        message: 'Please fix the highlighted fields before saving.',
      })
      return
    }

    if (updatePatient) {
      updatePatient({
        ...formData,
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
      })
    }

    setIsEditing(false)
    setNotice({
      type: 'success',
      message:
        'Profile updated in your browser session. Changes are demo-only and not permanently saved to a backend.',
    })
  }

  const activeData = isEditing ? formData : patient || {}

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
            My Profile
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            View and update your personal details, contact information, and
            emergency contact.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isEditing ? (
            <button
              type="button"
              onClick={handleStartEdit}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Edit3 className="w-4 h-4" aria-hidden="true" />
              Edit Profile
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={handleCancelEdit}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-semibold text-[#0F172A] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                Cancel
              </button>
              <button
                type="submit"
                form="patient-profile-form"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold shadow-sm cursor-pointer"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                Save Changes
              </button>
            </>
          )}
        </div>
      </div>

      {/* Feedback Notice */}
      <AnimatePresence>
        {notice && (
          <motion.div
            role="status"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 text-sm ${
              notice.type === 'success'
                ? 'bg-[#CCFBF1]/45 border-[#0F766E]/25 text-[#0F172A]'
                : 'bg-rose-50 border-rose-200 text-rose-800'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {notice.type === 'success' ? (
                <CheckCircle2
                  className="w-4.5 h-4.5 text-[#0F766E] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              ) : (
                <AlertCircle
                  className="w-4.5 h-4.5 text-rose-600 shrink-0 mt-0.5"
                  aria-hidden="true"
                />
              )}
              <span>{notice.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="text-slate-500 hover:text-[#0F172A] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Profile Identity Banner */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="bg-gradient-to-r from-[#2563EB] to-[#0F766E] px-6 py-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative shrink-0">
              <span className="w-20 h-20 rounded-2xl bg-white/15 border-2 border-white/30 flex items-center justify-center text-2xl font-bold overflow-hidden">
                {activeData.avatar_url ? (
                  <img
                    src={activeData.avatar_url}
                    alt={activeData.full_name || 'Patient profile'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  getInitials(activeData.full_name)
                )}
              </span>
            </div>

            <div className="min-w-0">
              <h3 className="text-xl font-bold truncate">
                {activeData.full_name || 'Patient'}
              </h3>
              <p className="text-sm text-blue-100 truncate">
                {activeData.email}
              </p>
              <span className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-xs font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                Patient Account • Demo Frontend State
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarSelected}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" aria-hidden="true" />
              {activeData.avatar_url ? 'Change Photo' : 'Upload Photo'}
            </button>
            {activeData.avatar_url && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                aria-label="Remove profile photo"
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-500/80 hover:bg-rose-600 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                Remove
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Profile Form / Sections */}
      <form
        id="patient-profile-form"
        onSubmit={handleSave}
        noValidate
        className="space-y-6"
      >
        {/* Personal Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
              <UserCircle className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Personal Information
              </h3>
              <p className="text-xs text-slate-500">
                Core identity details shown across your patient portal
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ProfileField
              id="profile-full-name"
              name="full_name"
              label="Full Name"
              value={activeData.full_name}
              onChange={handleChange}
              isEditing={isEditing}
              error={errors.full_name}
              required
            />
            <ProfileField
              id="profile-email"
              name="email"
              label="Email Address"
              type="email"
              icon={Mail}
              value={activeData.email}
              onChange={handleChange}
              isEditing={isEditing}
              error={errors.email}
              required
            />
            <ProfileField
              id="profile-phone"
              name="phone"
              label="Phone Number"
              type="tel"
              icon={Phone}
              value={activeData.phone}
              onChange={handleChange}
              isEditing={isEditing}
              error={errors.phone}
            />
            <ProfileField
              id="profile-dob"
              name="date_of_birth"
              label="Date of Birth"
              type="date"
              value={activeData.date_of_birth}
              onChange={handleChange}
              isEditing={isEditing}
            />
            <div>
              <label
                htmlFor="profile-gender"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5"
              >
                Gender
              </label>
              {isEditing ? (
                <select
                  id="profile-gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
                >
                  <option value="">Select gender</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              ) : (
                <p className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-sm font-medium text-[#0F172A]">
                  {activeData.gender || 'Not provided'}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Contact Information */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <span className="w-9 h-9 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
              <MapPin className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Contact Information
              </h3>
              <p className="text-xs text-slate-500">
                Residential address for correspondence
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <ProfileField
                id="profile-address"
                name="address"
                label="Street Address"
                value={activeData.address}
                onChange={handleChange}
                isEditing={isEditing}
              />
            </div>
            <ProfileField
              id="profile-city"
              name="city"
              label="City"
              value={activeData.city}
              onChange={handleChange}
              isEditing={isEditing}
            />
            <ProfileField
              id="profile-state"
              name="state"
              label="State"
              value={activeData.state}
              onChange={handleChange}
              isEditing={isEditing}
            />
            <ProfileField
              id="profile-postal-code"
              name="postal_code"
              label="Postal Code"
              value={activeData.postal_code}
              onChange={handleChange}
              isEditing={isEditing}
            />
          </div>
        </section>

        {/* Emergency Contact */}
        <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <span className="w-9 h-9 rounded-xl bg-[#CCFBF1]/70 text-[#0F766E] flex items-center justify-center shrink-0">
              <Users className="w-4.5 h-4.5" aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-base font-bold text-[#0F172A]">
                Emergency Contact
              </h3>
              <p className="text-xs text-slate-500">
                Person to reach in case of a medical emergency
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ProfileField
              id="profile-ec-name"
              name="emergency_contact_name"
              label="Contact Name"
              value={activeData.emergency_contact_name}
              onChange={handleChange}
              isEditing={isEditing}
            />
            <ProfileField
              id="profile-ec-relation"
              name="emergency_contact_relation"
              label="Relationship"
              value={activeData.emergency_contact_relation}
              onChange={handleChange}
              isEditing={isEditing}
            />
            <ProfileField
              id="profile-ec-phone"
              name="emergency_contact_phone"
              label="Phone Number"
              type="tel"
              value={activeData.emergency_contact_phone}
              onChange={handleChange}
              isEditing={isEditing}
              error={errors.emergency_contact_phone}
            />
          </div>
        </section>
      </form>
    </motion.div>
  )
}

function ProfileField({
  id,
  name,
  label,
  type = 'text',
  value,
  onChange,
  isEditing,
  error,
  required = false,
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5"
      >
        {label} {required && isEditing && <span className="text-rose-500">*</span>}
      </label>
      {isEditing ? (
        <>
          <input
            id={id}
            name={name}
            type={type}
            value={value || ''}
            onChange={onChange}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border text-sm text-[#0F172A] focus:outline-none focus:bg-white focus:ring-2 ${
              error
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-200 focus:border-[#2563EB] focus:ring-[#2563EB]/20'
            }`}
          />
          {error && (
            <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>
          )}
        </>
      ) : (
        <p className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70 text-sm font-medium text-[#0F172A] break-words">
          {value || 'Not provided'}
        </p>
      )}
    </div>
  )
}

export default PatientProfile
