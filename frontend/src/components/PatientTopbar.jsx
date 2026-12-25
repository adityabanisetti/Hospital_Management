import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, Menu, Search, X } from 'lucide-react'

function getInitials(fullName) {
  if (!fullName) return 'P'
  const parts = fullName.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

function PatientTopbar({
  patient,
  searchQuery = '',
  onSearchChange,
  onOpenMobileMenu,
  onSelectProfile,
  notifications = [],
}) {
  const [showNotifications, setShowNotifications] = useState(false)
  const firstName = patient?.full_name?.trim().split(/\s+/)[0] || 'Patient'

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-4">
        {/* Left: Mobile Menu Toggle & Welcome Greeting */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation sidebar"
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-[#2563EB] hover:bg-[#EFF6FF] transition-colors cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-[#0F172A] truncate">
              Welcome back, {firstName}
            </h1>
            <p className="hidden sm:block text-xs text-slate-500 truncate">
              Manage your appointments, prescriptions, and health records
            </p>
          </div>
        </div>

        {/* Center/Right: Search Field, Notifications & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {onSearchChange && (
            <div className="hidden md:flex relative items-center w-56 lg:w-72">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search doctors or prescriptions..."
                aria-label="Search appointments and prescriptions"
                className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200/90 text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          )}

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
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#0F766E] ring-2 ring-white" />
              )}
            </motion.button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.97 }}
                  transition={{ duration: 0.16 }}
                  className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl border border-slate-200 shadow-lg p-4 z-40"
                >
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                    <p className="text-xs font-semibold text-[#0F172A] uppercase tracking-wide">
                      Notifications ({notifications.length})
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      className="text-xs font-medium text-[#2563EB] hover:underline cursor-pointer"
                    >
                      Close
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="pt-3 text-xs text-slate-500 leading-relaxed">
                      You&apos;re all caught up. No new notifications.
                    </p>
                  ) : (
                    <ul className="mt-2.5 divide-y divide-slate-100 max-h-64 overflow-y-auto">
                      {notifications.map((item) => (
                        <li key={item.id} className="py-2.5 first:pt-1 last:pb-1">
                          <p className="text-xs font-semibold text-[#0F172A]">
                            {item.title}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-600 leading-relaxed">
                            {item.message}
                          </p>
                          <p className="mt-1 text-[11px] font-medium text-[#0F766E]">
                            {item.time}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Patient Profile Pill */}
          <button
            type="button"
            onClick={onSelectProfile}
            className="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200/80 transition-colors text-left cursor-pointer"
          >
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#DBEAFE] to-[#CCFBF1] text-[#1D4ED8] font-bold text-sm flex items-center justify-center shrink-0 overflow-hidden">
              {patient?.avatar_url ? (
                <img
                  src={patient.avatar_url}
                  alt={patient.full_name || 'Patient avatar'}
                  className="w-full h-full object-cover"
                />
              ) : (
                getInitials(patient?.full_name)
              )}
            </span>
            <div className="hidden lg:block min-w-0 max-w-44">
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

      {/* Mobile Search Bar */}
      {onSearchChange && (
        <div className="md:hidden px-4 pb-3">
          <div className="relative flex items-center">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search doctors or prescriptions..."
              aria-label="Search appointments and prescriptions"
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-50 border border-slate-200/90 text-xs text-[#0F172A] placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/20"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

export default PatientTopbar
