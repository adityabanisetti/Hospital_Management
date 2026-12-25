import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import {
  AlertCircle,
  ArrowRight,
  Info,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import RoleSelector from '../components/RoleSelector'
import FormInput from '../components/FormInput'
import ForgotPasswordModal from '../components/ForgotPasswordModal'
import {
  auth,
  getFirebaseAuthErrorMessage,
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
  const navigate = useNavigate()
  const [role, setRole] = useState('patient')
  const [values, setValues] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isForgotOpen, setIsForgotOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [authError, setAuthError] = useState('')
  const [statusNotice, setStatusNotice] = useState(null)

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    setAuthError('')
    setStatusNotice(null)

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

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateLoginFields(values)
    setTouched({ email: true, password: true })
    setErrors(validationErrors)
    setAuthError('')
    setStatusNotice(null)

    if (Object.keys(validationErrors).length > 0) {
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
      const credential = await signInWithEmailAndPassword(
        auth,
        trimmedEmail,
        values.password
      )
      const idToken = await credential.user.getIdToken()
      const response = await fetchCurrentUserProfile(idToken)
      const profile = response?.user

      if (!profile) {
        await signOut(auth).catch(() => {})
        setAuthError(
          'Your account signed in, but your hospital profile could not be loaded.'
        )
        return
      }

      if (profile.role && profile.role !== role) {
        await signOut(auth).catch(() => {})
        setAuthError(
          `This account is registered as "${profile.role}". Please switch the role selector to sign in.`
        )
        return
      }

      if (profile.role === 'patient') {
        navigate('/patient/dashboard', { replace: true })
        return
      }

      setStatusNotice({
        role: profile.role,
        email: profile.email || trimmedEmail,
      })
    } catch (err) {
      setAuthError(
        err?.status !== undefined
          ? err.message || 'Unable to verify your profile with the server.'
          : getFirebaseAuthErrorMessage(err)
      )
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
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        <RoleSelector
          selectedRole={role}
          onSelectRole={(nextRole) => {
            setRole(nextRole)
            setAuthError('')
            setStatusNotice(null)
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
                  Signed in as{' '}
                  <span className="capitalize">{statusNotice.role}</span>
                </p>
                <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                  Authenticated{' '}
                  <span className="font-medium text-[#0F172A]">
                    {statusNotice.email}
                  </span>
                  . The{' '}
                  <span className="capitalize">{statusNotice.role}</span>{' '}
                  dashboard is not yet available.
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
          Create an account
        </Link>
      </div>

      <ForgotPasswordModal
        isOpen={isForgotOpen}
        onClose={() => setIsForgotOpen(false)}
        initialEmail={values.email}
      />
    </AuthLayout>
  )
}

export default Login
