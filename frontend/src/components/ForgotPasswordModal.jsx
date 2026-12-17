import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { sendPasswordResetEmail } from 'firebase/auth'
import { AlertCircle, CheckCircle2, Loader2, Mail, X } from 'lucide-react'
import FormInput from './FormInput'
import {
  auth,
  getFirebaseAuthErrorMessage,
  getMissingFirebaseClientEnv,
  isFirebaseClientConfigured,
} from '../config/firebase'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ForgotPasswordDialog({ onClose, initialEmail }) {
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [submittedEmail, setSubmittedEmail] = useState('')

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSending) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose, isSending])

  const handleSubmit = async (event) => {
    event.preventDefault()
    const trimmedEmail = email.trim()

    if (!trimmedEmail) {
      setError('Please enter your email address.')
      return
    }
    if (!emailRegex.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }

    if (!isFirebaseClientConfigured() || !auth) {
      const missing = getMissingFirebaseClientEnv().join(', ')
      setSubmitError(
        `Firebase Web SDK is not configured. Missing in frontend/.env: ${missing}`
      )
      return
    }

    setError('')
    setSubmitError('')
    setIsSending(true)

    try {
      await sendPasswordResetEmail(auth, trimmedEmail)
      setSubmittedEmail(trimmedEmail)
    } catch (err) {
      setSubmitError(getFirebaseAuthErrorMessage(err))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="forgot-password-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => {
          if (!isSending) onClose()
        }}
        className="fixed inset-0 bg-[#0F172A]/50 backdrop-blur-xs"
      />

      {/* Modal Panel */}
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xl p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-semibold">
              Account Recovery
            </span>
            <h2
              id="forgot-password-title"
              className="mt-2 text-xl font-bold text-[#0F172A]"
            >
              Reset your password
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSending}
            aria-label="Close password reset dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {submittedEmail ? (
          <div className="mt-5">
            <div className="rounded-xl bg-[#CCFBF1]/45 border border-[#0F766E]/20 p-4 flex items-start gap-3">
              <CheckCircle2
                className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="text-sm text-[#0F172A]">
                <p className="font-semibold">Password reset email sent</p>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  If an account exists for{' '}
                  <span className="font-medium text-[#0F172A]">
                    {submittedEmail}
                  </span>
                  , a Firebase password reset link has been sent to your inbox.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-5 w-full py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            <p className="text-sm text-slate-600 leading-relaxed">
              Enter the email address associated with your MediConnect account
              and we&apos;ll send you a password reset link.
            </p>

            <FormInput
              id="forgot-password-email"
              name="resetEmail"
              label="Email Address"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                if (error) setError('')
                if (submitError) setSubmitError('')
              }}
              placeholder="you@example.com"
              icon={Mail}
              autoComplete="email"
              error={error}
              required
            />

            <AnimatePresence>
              {submitError && (
                <motion.div
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="rounded-xl bg-rose-50 border border-rose-200 p-3 flex items-start gap-2.5 text-xs font-medium text-rose-700"
                >
                  <AlertCircle
                    className="w-4 h-4 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{submitError}</span>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isSending}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <motion.button
                type="submit"
                disabled={isSending}
                whileHover={isSending ? undefined : { y: -1 }}
                whileTap={isSending ? undefined : { scale: 0.98 }}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSending && (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                )}
                {isSending ? 'Sending...' : 'Send Reset Link'}
              </motion.button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  )
}

function ForgotPasswordModal({ isOpen, onClose, initialEmail = '' }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <ForgotPasswordDialog onClose={onClose} initialEmail={initialEmail} />
      )}
    </AnimatePresence>
  )
}

export default ForgotPasswordModal
