import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Info, Lock, Mail } from 'lucide-react'
import AuthLayout from '../components/AuthLayout'
import RoleSelector from '../components/RoleSelector'
import FormInput from '../components/FormInput'
import ForgotPasswordModal from '../components/ForgotPasswordModal'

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
  const [readyNotice, setReadyNotice] = useState(null)

  const handleFieldChange = (event) => {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)
    setReadyNotice(null)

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

  const handleSubmit = (event) => {
    event.preventDefault()
    const validationErrors = validateLoginFields(values)
    setTouched({ email: true, password: true })
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) {
      return
    }

    // TODO: Integrate Firebase Authentication here:
    // 1. Call signInWithEmailAndPassword(auth, values.email.trim(), values.password)
    // 2. Verify the signed-in user's role matches `role` before routing to their portal.
    setReadyNotice({
      role,
      email: values.email.trim(),
    })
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
            setReadyNotice(null)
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
          {readyNotice && (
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
                  Form validated for{' '}
                  <span className="capitalize">{readyNotice.role}</span> sign-in
                </p>
                <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                  Ready to authenticate{' '}
                  <span className="font-medium text-[#0F172A]">
                    {readyNotice.email}
                  </span>{' '}
                  once Firebase Authentication is connected.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          type="submit"
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.99 }}
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
        >
          Sign In
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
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
