import { useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { sendPasswordResetEmail } from 'firebase/auth'
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  KeyRound,
  Loader2,
  Lock,
  Moon,
  Palette,
  Shield,
  Sun,
  UserCircle,
  X,
} from 'lucide-react'
import {
  auth,
  getFirebaseAuthErrorMessage,
  isFirebaseClientConfigured,
} from '../config/firebase'

function ToggleSwitch({ id, label, description, checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5 border-b border-slate-100 last:border-b-0">
      <div>
        <label
          htmlFor={id}
          className="text-sm font-semibold text-[#0F172A] cursor-pointer"
        >
          {label}
        </label>
        <p className="text-xs text-slate-500 mt-0.5">{description}</p>
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2 ${
          checked ? 'bg-[#0F766E]' : 'bg-slate-200'
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  )
}

function PatientSettings() {
  const {
    patient,
    notificationPrefs = {},
    updateNotificationPrefs,
    theme = 'light',
    setTheme,
  } = useOutletContext() || {}

  const [isSendingReset, setIsSendingReset] = useState(false)
  const [notice, setNotice] = useState(null)

  const handlePasswordReset = async () => {
    const email = patient?.email?.trim()
    if (!email) {
      setNotice({
        type: 'error',
        message: 'No account email address is available for password reset.',
      })
      return
    }

    if (!isFirebaseClientConfigured() || !auth) {
      setNotice({
        type: 'error',
        message:
          'Firebase Authentication is not configured in this environment.',
      })
      return
    }

    setIsSendingReset(true)
    setNotice(null)
    try {
      await sendPasswordResetEmail(auth, email)
      setNotice({
        type: 'success',
        message: `Password reset email requested for ${email}. Please check your inbox.`,
      })
    } catch (err) {
      setNotice({
        type: 'error',
        message: getFirebaseAuthErrorMessage(err),
      })
    } finally {
      setIsSendingReset(false)
    }
  }

  const handlePrefToggle = (key, value) => {
    if (updateNotificationPrefs) {
      updateNotificationPrefs({ [key]: value })
      setNotice({
        type: 'success',
        message: 'Notification preferences updated for this browser session.',
      })
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="max-w-4xl space-y-6"
    >
      {/* Page Header */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-[#0F172A]">
          Settings
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Manage your account security, notification preferences, appearance,
          and privacy information.
        </p>
      </div>

      {/* Feedback Banner */}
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

      {/* Account Settings */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <span className="w-9 h-9 rounded-xl bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <UserCircle className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Account Settings
            </h3>
            <p className="text-xs text-slate-500">
              Account overview and password management
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4">
            <p className="font-semibold uppercase text-slate-500">
              Signed-in Account
            </p>
            <p className="mt-1 text-sm font-bold text-[#0F172A]">
              {patient?.full_name || 'Patient'}
            </p>
            <p className="text-slate-600 mt-0.5">{patient?.email}</p>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4">
            <p className="font-semibold uppercase text-slate-500">
              Authentication Provider
            </p>
            <p className="mt-1 text-sm font-bold text-[#0F172A] flex items-center gap-1.5">
              <Lock className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              Firebase Authentication
            </p>
            <p className="text-slate-600 mt-0.5">
              Passwords are never stored in browser storage.
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl bg-[#EFF6FF]/60 border border-[#BFDBFE]/80 p-4">
          <div className="flex items-start gap-3">
            <KeyRound
              className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">
                Change Password
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Send a secure Firebase password reset link to{' '}
                <strong>{patient?.email}</strong>.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePasswordReset}
            disabled={isSendingReset}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-xs font-semibold shadow-xs transition-colors shrink-0 cursor-pointer"
          >
            {isSendingReset ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                Sending...
              </>
            ) : (
              'Send Reset Email'
            )}
          </button>
        </div>
      </section>

      {/* Notification Preferences */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <span className="w-9 h-9 rounded-xl bg-[#CCFBF1]/70 text-[#0F766E] flex items-center justify-center shrink-0">
            <Bell className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Notification Preferences
            </h3>
            <p className="text-xs text-slate-500">
              Changes immediately control which alerts appear in the topbar
            </p>
          </div>
        </div>

        <div className="mt-2">
          <ToggleSwitch
            id="pref-appointments"
            label="Appointment Reminders"
            description="Show upcoming consultation and pending check-up alerts in the bell menu."
            checked={Boolean(notificationPrefs.appointmentReminders)}
            onChange={(val) => handlePrefToggle('appointmentReminders', val)}
          />
          <ToggleSwitch
            id="pref-prescriptions"
            label="Prescription Notifications"
            description="Receive alerts when new digital prescriptions are added to your portal."
            checked={Boolean(notificationPrefs.prescriptionAlerts)}
            onChange={(val) => handlePrefToggle('prescriptionAlerts', val)}
          />
          <ToggleSwitch
            id="pref-general"
            label="General Portal Updates"
            description="Show general MediConnect announcements and wellness reminders."
            checked={Boolean(notificationPrefs.generalUpdates)}
            onChange={(val) => handlePrefToggle('generalUpdates', val)}
          />
        </div>
      </section>

      {/* Appearance */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <span className="w-9 h-9 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
            <Palette className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">Appearance</h3>
            <p className="text-xs text-slate-500">
              Choose your preferred portal color theme
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme && setTheme('light')}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              theme === 'light'
                ? 'border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/15'
                : 'border-slate-200 hover:border-[#BFDBFE]'
            }`}
          >
            <span className="w-10 h-10 rounded-xl bg-white border border-slate-200 text-amber-500 flex items-center justify-center shrink-0">
              <Sun className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">Light Mode</p>
              <p className="text-xs text-slate-500">
                Bright white &amp; blue healthcare workspace
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setTheme && setTheme('dark')}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              theme === 'dark'
                ? 'border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/15'
                : 'border-slate-200 hover:border-[#BFDBFE]'
            }`}
          >
            <span className="w-10 h-10 rounded-xl bg-slate-900 text-sky-300 flex items-center justify-center shrink-0">
              <Moon className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#0F172A]">Dark Mode</p>
              <p className="text-xs text-slate-500">
                Low-glare slate backdrop for dim lighting
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* Privacy & Data Handling */}
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-5 sm:p-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <span className="w-9 h-9 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
            <Shield className="w-4.5 h-4.5" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-base font-bold text-[#0F172A]">
              Privacy &amp; Data Handling
            </h3>
            <p className="text-xs text-slate-500">
              How this frontend preview handles your information
            </p>
          </div>
        </div>

        <ul className="mt-4 space-y-2.5 text-xs sm:text-sm text-slate-600 leading-relaxed list-disc pl-5">
          <li>
            All appointments, prescriptions, and medical history records shown
            in this portal are <strong>sample mock data</strong> for frontend
            demonstration only.
          </li>
          <li>
            Profile edits and preference toggles are stored locally in your
            browser (<code className="text-xs font-mono">localStorage</code>) so
            they persist during your review session.
          </li>
          <li>
            No passwords or authentication secrets are ever saved in local
            storage.
          </li>
          <li>
            When the Express backend and MySQL database are connected in a
            future phase, all patient records will be loaded securely over
            authenticated API requests.
          </li>
        </ul>
      </section>
    </motion.div>
  )
}

export default PatientSettings
