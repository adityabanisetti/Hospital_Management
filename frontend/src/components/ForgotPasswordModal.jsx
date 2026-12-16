import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, Mail, X } from 'lucide-react'
import FormInput from './FormInput'

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function ForgotPasswordDialog({ onClose, initialEmail }) {
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState('')
  const [submittedEmail, setSubmittedEmail] = useState('')

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  const handleSubmit = (event) => {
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

    setError('')
    // TODO: Connect Firebase sendPasswordResetEmail(auth, trimmedEmail) here.
    setSubmittedEmail(trimmedEmail)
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
        onClick={onClose}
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
            aria-label="Close password reset dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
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
                <p className="font-semibold">Reset request prepared</p>
                <p className="mt-1 text-slate-600 leading-relaxed">
                  Validation passed for{' '}
                  <span className="font-medium text-[#0F172A]">
                    {submittedEmail}
                  </span>
                  . Connect Firebase Authentication to send live password reset
                  emails.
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
              Enter the email address associated with your MediConnect account.
              Once connected to Firebase Auth, a reset link will be sent there.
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
              }}
              placeholder="you@example.com"
              icon={Mail}
              autoComplete="email"
              error={error}
              required
            />

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <motion.button
                type="submit"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="px-5 py-2.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
              >
                Send Reset Link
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
