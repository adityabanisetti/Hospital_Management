import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Lock,
  LogOut,
  Mail,
} from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import RoleSelector from '../components/RoleSelector'
import FormInput from '../components/FormInput'
import ForgotPasswordModal from '../components/ForgotPasswordModal'
import {
  auth,
  getFirebaseAuthErrorMessage,
  getMissingFirebaseClientEnv,
  isFirebaseClientConfigured,
} from '../config/firebase'
import { fetchCurrentUserProfile } from '../services/api'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validateLoginFields(values) {
  const errors = {}
  const trimmedEmail = values.email.trim()

  if (!trimmedEmail) {
    errors.email = 'Email address is required.'
  } else if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Enter a valid email address.'
  }

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (values.password.length < 6) {
    errors.password = 'Password must be at least 6 characters.'
  }

  return errors
}

function Login() {
  const [role, setRole] = useState('patient')
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isForgotOpen, setIsForgotOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [serverError, setServerError] = useState('')
  const [authenticatedUser, setAuthenticatedUser] = useState(null)

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    if (serverError) setServerError('')

    if (touched[name]) {
      const nextErrors = validateLoginFields(nextValues)
      setErrors((prev) => ({ ...prev, [name]: nextErrors[name] }))
    }
  }

  const handleFieldBlur = (event) => {
    const { name } = event.target
    setTouched((prev) => ({ ...prev, [name]: true }))
    const nextErrors = validateLoginFields(values)
    setErrors((prev) => ({ ...prev, [name]: nextErrors[name] }))
  }

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth).catch(() => {})
    }
    setAuthenticatedUser(null)
    setValues({ email: '', password: '' })
    setTouched({})
    setErrors({})
    setServerError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateLoginFields(values)
    setTouched({ email: true, password: true })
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
    let firebaseSignedIn = false

    try {
      const credential = await signInWithEmailAndPassword(
        auth,
        values.email.trim(),
        values.password
      )
      firebaseSignedIn = true

      const idToken = await credential.user.getIdToken()
      const profileResponse = await fetchCurrentUserProfile(idToken)
      const userProfile = profileResponse?.user

      if (!userProfile || !userProfile.role) {
        await signOut(auth).catch(() => {})
        setServerError('User profile could not be verified by the server.')
        return
      }

      // Enforce backend-stored role; never trust client-selected role alone.
      if (userProfile.role !== role) {
        await signOut(auth).catch(() => {})
        setServerError(
          `Role mismatch: this account is registered as "${userProfile.role}", not "${role}". Please select "${userProfile.role}" to sign in.`
        )
        return
      }

      setAuthenticatedUser(userProfile)
      setValues((prev) => ({ ...prev, password: '' }))
    } catch (err) {
      if (firebaseSignedIn) {
        await signOut(auth).catch(() => {})
      }
      setServerError(getFirebaseAuthErrorMessage(err))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      badge="Portal Sign In"
      title="Welcome back to MediConnect"
      subtitle="Select your role and sign in to access your hospital portal."
    >
      {authenticatedUser ? (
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
              <p className="font-bold text-base">Signed in successfully</p>
              <p className="text-slate-600">
                Welcome,{' '}
                <span className="font-semibold text-[#0F172A]">
                  {authenticatedUser.full_name}
                </span>
              </p>
              <p className="text-xs text-slate-600">
                Email:{' '}
                <span className="font-medium text-[#0F172A]">
                  {authenticatedUser.email}
                </span>{' '}
                • Verified Role:{' '}
                <span className="inline-block px-2 py-0.5 rounded-full bg-[#0F766E] text-white font-semibold capitalize text-[11px]">
                  {authenticatedUser.role}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/"
              className="flex-1 text-center py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold transition-colors"
            >
              Go to Home
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-200 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </motion.div>
      ) : (
        <>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <RoleSelector
              selectedRole={role}
              onSelectRole={(nextRole) => {
                setRole(nextRole)
                if (serverError) setServerError('')
              }}
              label="Sign in as"
            />

            <FormInput
              id="login-email"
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

            <div>
              <FormInput
                id="login-password"
                name="password"
                label="Password"
                type="password"
                value={values.password}
                onChange={handleFieldChange}
                onBlur={handleFieldBlur}
                placeholder="Enter your password"
                icon={Lock}
                autoComplete="current-password"
                error={errors.password}
                required
              />

              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsForgotOpen(true)}
                  className="text-xs font-semibold text-[#0F766E] hover:text-[#115E59] hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded"
                >
                  Forgot password?
                </button>
              </div>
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
                  Signing In...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </motion.button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-sm text-slate-600">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-[#0F766E] hover:text-[#115E59] hover:underline"
            >
              Create a patient account
            </Link>
          </div>
        </>
      )}

      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        initialEmail={values.email}
      />
    </AuthLayout>
  )
}

export default Login
