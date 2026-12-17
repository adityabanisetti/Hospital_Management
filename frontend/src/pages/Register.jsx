import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import FormInput from '../components/FormInput'
import {
  auth,
  getFirebaseAuthErrorMessage,
  getMissingFirebaseClientEnv,
  isFirebaseClientConfigured,
} from '../config/firebase'
import { registerPatientProfile } from '../services/api'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const passwordStrengthRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/
const phoneRegex = /^[+\d\s()-]{7,20}$/

function validateRegisterFields(values) {
  const errors = {}
  const trimmedName = values.fullName.trim()

  if (!trimmedName) {
    errors.fullName = 'Full name is required.'
  } else if (trimmedName.length < 2 || trimmedName.length > 150) {
    errors.fullName = 'Full name must be between 2 and 150 characters.'
  }

  const trimmedPhone = values.phone.trim()
  if (trimmedPhone && !phoneRegex.test(trimmedPhone)) {
    errors.phone =
      'Phone must be 7–20 characters using digits, spaces, +, -, or parentheses.'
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
  const [values, setValues] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [registeredUser, setRegisteredUser] = useState(null)

  const handleFieldChange = (event) => {
    const { name, type, value, checked } = event.target
    const nextValue = type === 'checkbox' ? checked : value
    const nextValues = { ...values, [name]: nextValue }
    setValues(nextValues)
    if (serverError) setServerError('')

    if (touched[name] || name === 'acceptTerms') {
      const nextErrors = validateRegisterFields(nextValues)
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
    const nextErrors = validateRegisterFields(values)
    setErrors((prev) => ({ ...prev, [name]: nextErrors[name] }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateRegisterFields(values)
    setTouched({
      fullName: true,
      phone: true,
      email: true,
      password: true,
      confirmPassword: true,
      acceptTerms: true,
    })
    setErrors(validationErrors)
    setServerError('')

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    if (!isFirebaseClientConfigured() || !auth) {
      const missing = getMissingFirebaseClientEnv().join(', ')
      setServerError(
        `Firebase Web SDK is not configured. Please set ${missing} in frontend/.env.`
      )
      return
    }

    setIsSubmitting(true)
    let createdCredential = null

    try {
      createdCredential = await createUserWithEmailAndPassword(
        auth,
        values.email.trim(),
        values.password
      )

      const idToken = await createdCredential.user.getIdToken()

      const response = await registerPatientProfile({
        idToken,
        full_name: values.fullName.trim(),
        phone: values.phone.trim() || undefined,
      })

      setRegisteredUser(response.user)
      setValues({
        fullName: '',
        phone: '',
        email: '',
        password: '',
        confirmPassword: '',
        acceptTerms: false,
      })
      setTouched({})
      setErrors({})
    } catch (err) {
      // Avoid leaving an orphaned Firebase Auth account if MySQL persistence fails
      if (createdCredential?.user) {
        await createdCredential.user.delete().catch(async () => {
          await signOut(auth).catch(() => {})
        })
      }
      setServerError(getFirebaseAuthErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      badge="Patient Registration"
      title="Create your MediConnect account"
      subtitle="Register as a Patient to book appointments and manage your care."
    >
      {registeredUser ? (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="rounded-xl bg-[#CCFBF1]/45 border border-[#0F766E]/25 p-5 flex items-start gap-3.5">
            <CheckCircle2
              className="w-6 h-6 text-[#0F766E] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-sm text-[#0F172A] space-y-1">
              <p className="font-bold text-base">
                Patient account created successfully
              </p>
              <p className="text-slate-600">
                Registered{' '}
                <span className="font-semibold text-[#0F172A]">
                  {registeredUser.full_name}
                </span>{' '}
                ({registeredUser.email})
              </p>
              <p className="text-xs text-slate-600">
                Assigned Role:{' '}
                <span className="inline-block px-2 py-0.5 rounded-full bg-[#0F766E] text-white font-semibold capitalize text-[11px]">
                  {registeredUser.role}
                </span>
              </p>
            </div>
          </div>

          <Link
            to="/login"
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold shadow-sm transition-colors"
          >
            Continue to Sign In
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </motion.div>
      ) : (
        <>
          {/* Security Policy Banner: Patient-only self-registration */}
          <div className="mb-5 rounded-xl bg-[#CCFBF1]/35 border border-[#0F766E]/20 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-slate-700">
            <ShieldCheck
              className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <span>
              Public self-registration is for{' '}
              <strong className="text-[#0F172A]">Patient</strong> accounts.
              Doctor and Admin accounts are provisioned through authorized
              hospital onboarding.
            </span>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <FormInput
              id="register-full-name"
              name="fullName"
              label="Full Name"
              type="text"
              value={values.fullName}
              onChange={handleFieldChange}
              onBlur={handleFieldBlur}
              placeholder="Jane Doe"
              icon={User}
              autoComplete="name"
              error={errors.fullName}
              required
            />

            <div className="grid sm:grid-cols-2 gap-4">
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

              <FormInput
                id="register-phone"
                name="phone"
                label="Phone Number (Optional)"
                type="tel"
                value={values.phone}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                placeholder="+1 555-010-9988"
                icon={Phone}
                autoComplete="tel"
                error={errors.phone}
              />
            </div>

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
                  for MediConnect patient portals.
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
                    <AlertCircle
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errors.acceptTerms}</span>
                  </motion.p>
                )}
              </AnimatePresence>
            </div>

            <AnimatePresence>
              {serverError && (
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
                  <span className="text-xs sm:text-sm leading-relaxed">
                    {serverError}
                  </span>
                </motion.div>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={isSubmitting ? undefined : { y: -1 }}
              whileTap={isSubmitting ? undefined : { scale: 0.99 }}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Patient Account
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
        </>
      )}
    </AuthLayout>
  )
}

export default Register
