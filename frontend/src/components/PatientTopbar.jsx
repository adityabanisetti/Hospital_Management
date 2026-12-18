import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Menu } from 'lucide-react'

function getInitials(fullName) {
  if (!fullName) return 'P'
  const parts = fullName.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function PatientTopbar({
  patient,
  onOpenMobileMenu,
  onSelectProfile,
  notificationCount = 0,
}) {
  const [showNotifications, setShowNotifications] = useState(false)
  const firstName = patient?.full_name?.trim().split(/\s+/)[0] || 'Patient'

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Mobile Menu Toggle & Welcome Greeting */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation sidebar"
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-[#0F172A] truncate">
              Welcome back, {firstName}
            </h1>
            <p className="hidden sm:block text-xs text-slate-500 truncate">
              Manage your appointments, prescriptions, and health profile
            </p>
          </div>
        </div>

        {/* Right: Notifications & Profile Summary */}
        <div className="flex items-center gap-2.5 sm:gap-3.5 relative">
          {/* Notification Bell */}
          <div className="relative">
            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => setShowNotifications((prev) => !prev)}
              aria-label="View notifications"
              aria-expanded={showNotifications}
              className="relative p-2.5 rounded-xl border border-slate-200/90 bg-white text-slate-600 hover:text-[#2563EB] hover:border-[#BFDBFE] hover:bg-[#EFF6FF]/50 transition-colors cursor-pointer"
            >
              <Bell className="w-4.5 h-4.5" aria-hidden="true" />
              {notificationCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2563EB]" />
              )}
            </motion.button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-lg p-4 z-40"
                >
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-[#0F172A] uppercase tracking-wide">
                      Notifications
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-xs text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <p className="pt-3 text-xs text-slate-500 leading-relaxed">
                    No new notifications yet. Appointment reminders and
                    prescription alerts will appear here once backend
                    notifications are enabled.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Patient Profile Pill */}
          <button
            type="button"
            onClick={onSelectProfile}
            className="flex items-center gap-2.5 pl-1.5 pr-2.5 py-1 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200/80 transition-colors text-left cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-[#DBEAFE] text-[#1D4ED8] font-bold text-sm flex items-center justify-center shrink-0">
              {getInitials(patient?.full_name)}
            </span>
            <div className="hidden md:block min-w-0 max-w-44">
              <p className="text-sm font-semibold text-[#0F172A] truncate">
                {patient?.full_name || 'Patient'}
              </p>
              <p className="text-[11px] text-slate-500 truncate">
                {patient?.email || ''}
              </p>
            </div>
          </button>
        </div>
      </div>
    </header>
  )
}

export default PatientTopbar
