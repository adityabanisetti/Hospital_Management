import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import {
  AlertCircle,
  ArrowRight,
  Info,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Stethoscope,
  User,
} from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import RoleSelector from '../components/RoleSelector'
import FormInput from '../components/FormInput'
import {
  auth,
  getFirebaseAuthErrorMessage,
  isFirebaseClientConfigured,
} from '../config/firebase'

const SESSION_KEY = 'mediconnect_patient_session'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const passwordStrengthRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/

function validateRegisterFields(values, role) {
  const errors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Full name is required.'
  } else if (values.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
  }

  if (role === 'doctor' && !values.specialization.trim()) {
    errors.specialization = 'Please enter your medical specialization.'
  }

  const trimmedEmail = values.email.trim()
  if (!trimmedEmail) {
    errors.email = 'Email address is required.'
  } else if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (!passwordStrengthRegex.test(values.password)) {
    errors.password =
      'Use at least 8 characters including a letter and a number.'
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.'
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Passwords do not match.'
  }

  if (!values.acceptTerms) {
    errors.acceptTerms = 'Please accept the terms to continue.'
  }

  return errors
}

function Register() {
  const navigate = useNavigate()
  const [role, setRole] = useState('patient')
  const [values, setValues] = useState({
    fullName: '',
    specialization: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [authError, setAuthError] = useState('')
  const [statusNotice, setStatusNotice] = useState(null)

  const handleFieldChange = (event) => {
    const { name, type, value, checked } = event.target
    const nextValue = type === 'checkbox' ? checked : value
    const nextValues = { ...values, [name]: nextValue }
    setValues(nextValues)
    setAuthError('')
    setStatusNotice(null)

    if (touched[name] || name === 'acceptTerms') {
      const nextErrors = validateRegisterFields(nextValues, role)
      setErrors((prev) => ({
        ...prev,
        [name]: nextErrors[name],
        ...(name === 'password' && touched.confirmPassword
          ? { confirmPassword: nextErrors.confirmPassword }
          : {}),
      }))
    }
  }

  const handleFieldBlur = (event) => {
    const { name } = event.target
    setTouched((prev) => ({ ...prev, [name]: true }))
    const nextErrors = validateRegisterFields(values, role)
    setErrors((prev) => ({ ...prev, [name]: nextErrors[name] }))
  }

  const handleRoleChange = (nextRole) => {
    setRole(nextRole)
    setAuthError('')
    setStatusNotice(null)
    if (nextRole !== 'doctor') {
      setErrors((prev) => ({ ...prev, specialization: undefined }))
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateRegisterFields(values, role)
    setTouched({
      fullName: true,
      specialization: role === 'doctor',
      email: true,
      password: true,
      confirmPassword: true,
      acceptTerms: true,
    })
    setErrors(validationErrors)
    setAuthError('')
    setStatusNotice(null)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    if (role !== 'patient') {
      setStatusNotice({
        role,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
      })
      return
    }

    if (!isFirebaseClientConfigured() || !auth) {
      setAuthError(
        'Firebase Authentication is not configured. Check your frontend environment variables.'
      )
      return
    }

    setIsSubmitting(true)
    try {
      const trimmedEmail = values.email.trim()
      const trimmedName = values.fullName.trim()
      const credential = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        values.password
      )
      try {
        sessionStorage.setItem(
          SESSION_KEY,
          JSON.stringify({
            id: credential.user.uid,
            full_name: trimmedName,
            email: credential.user.email || trimmedEmail,
            role: 'patient',
          })
        )
      } catch {
        // Ignore storage errors
      }
      navigate('/patient/dashboard', { replace: true })
    } catch (err) {
      setAuthError(getFirebaseAuthErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      badge="Create Account"
      title="Join MediConnect"
      subtitle="Register as a Patient, Doctor, or Admin to get started."
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <RoleSelector
          selectedRole={role}
          onSelectRole={handleRoleChange}
          label="Register as"
        />

        <FormInput
          id="register-full-name"
          name="fullName"
          label="Full Name"
          type="text"
          value={values.fullName}
          onChange={handleFieldChange}
          onBlur={handleFieldBlur}
          placeholder="Dr. Alex Morgan or Jamie Lee"
          icon={User}
          autoComplete="name"
          error={errors.fullName}
          required
        />

        {/* Conditional Role Context */}
        <AnimatePresence mode="wait">
          {role === 'doctor' && (
            <motion.div
              key="doctor-specialization"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <FormInput
                id="register-specialization"
                name="specialization"
                label="Medical Specialization"
                type="text"
                value={values.specialization}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                placeholder="e.g., Cardiology, Pediatrics, General Medicine"
                icon={Stethoscope}
                error={errors.specialization}
                required
              />
            </motion.div>
          )}

          {role === 'admin' && (
            <motion.div
              key="admin-note"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="rounded-xl bg-slate-50 border border-slate-200 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-600"
            >
              <ShieldCheck
                className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>
                Administrator accounts are prepared for role verification when
                Firebase Authentication and hospital access rules are connected.
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <FormInput
          id="register-email"
          name="email"
          label="Email Address"
          type="email"
          value={values.email}
          onChange={handleFieldChange}
          onBlur={handleFieldBlur}
          placeholder="you@example.com"
          icon={Mail}
          autoComplete="email"
          error={errors.email}
          required
        />

        <div className="grid sm:grid-cols-2 gap-4">
          <FormInput
            id="register-password"
            name="password"
            label="Password"
            type="password"
            value={values.password}
            onChange={handleFieldChange}
            onBlur={handleFieldBlur}
            placeholder="Create password"
            icon={Lock}
            autoComplete="new-password"
            hint="Min. 8 chars with letter & number"
            error={errors.password}
            required
          />

          <FormInput
            id="register-confirm-password"
            name="confirmPassword"
            label="Confirm Password"
            type="password"
            value={values.confirmPassword}
            onChange={handleFieldChange}
            onBlur={handleFieldBlur}
            placeholder="Re-enter password"
            icon={Lock}
            autoComplete="new-password"
            error={errors.confirmPassword}
            required
          />
        </div>

        {/* Terms & Privacy Checkbox */}
        <div>
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              name="acceptTerms"
              checked={values.acceptTerms}
              onChange={handleFieldChange}
              aria-invalid={Boolean(errors.acceptTerms)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F766E] focus:ring-[#0F766E] accent-[#0F766E]"
            />
            <span className="text-xs sm:text-sm text-slate-600 leading-snug">
              I agree to the{' '}
              <span className="font-medium text-[#0F172A]">
                Terms of Service
              </span>{' '}
              and{' '}
              <span className="font-medium text-[#0F172A]">
                Privacy Policy
              </span>{' '}
              for MediConnect patient and staff portals.
            </span>
          </label>

          <AnimatePresence>
            {errors.acceptTerms && (
              <motion.p
                role="alert"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-rose-600"
              >
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{errors.acceptTerms}</span>
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <AnimatePresence>
          {authError && (
            <motion.div
              role="alert"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 flex items-start gap-3 text-sm text-rose-800"
            >
              <AlertCircle
                className="w-5 h-5 text-rose-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{authError}</span>
            </motion.div>
          )}

          {statusNotice && (
            <motion.div
              role="status"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              className="rounded-xl bg-[#CCFBF1]/45 border border-[#0F766E]/25 p-3.5 flex items-start gap-3 text-sm text-[#0F172A]"
            >
              <Info
                className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">
                  Self-registration is currently for Patient accounts
                </p>
                <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                  Please contact your hospital administrator to provision a{' '}
                  <span className="capitalize">{statusNotice.role}</span>{' '}
                  account for{' '}
                  <span className="font-medium text-[#0F172A]">
                    {statusNotice.email}
                  </span>
                  .
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileHover={isSubmitting ? undefined : { y: -1 }}
          whileTap={isSubmitting ? undefined : { scale: 0.99 }}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] disabled:opacity-60 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              Creating Account...
            </>
          ) : (
            <>
              Create Account
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </>
          )}
        </motion.button>
      </form>

      <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-semibold text-[#0F766E] hover:text-[#115E59] hover:underline"
        >
          Sign in
        </Link>
      </div>
    </AuthLayout>
  )
}

export default Register
