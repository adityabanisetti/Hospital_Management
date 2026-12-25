import { NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  CalendarCheck,
  CalendarPlus,
  ClipboardList,
  FileText,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  UserCircle,
  X,
} from 'lucide-react'

const navItems = [
  { to: '/patient/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patient/book-appointment', label: 'Book Appointment', icon: CalendarPlus },
  { to: '/patient/appointments', label: 'My Appointments', icon: CalendarCheck },
  { to: '/patient/prescriptions', label: 'Prescriptions', icon: FileText },
  { to: '/patient/medical-history', label: 'Medical History', icon: ClipboardList },
  { to: '/patient/profile', label: 'My Profile', icon: UserCircle },
  { to: '/patient/settings', label: 'Settings', icon: Settings },
]

function SidebarContent({ onLogout, onCloseMobile, isLoggingOut }) {
  return (
    <div className="h-full flex flex-col bg-white border-r border-slate-200/90">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-slate-100 flex items-center justify-between">
        <NavLink
          to="/patient/dashboard"
          onClick={() => {
            if (onCloseMobile) onCloseMobile()
          }}
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg"
        >
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#0F766E] text-white flex items-center justify-center shadow-sm">
            <Plus className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
          </span>
          <div>
            <span className="text-lg font-bold tracking-tight text-[#0F172A] block leading-none">
              Medi<span className="text-[#2563EB]">Connect</span>
            </span>
            <span className="text-[11px] font-medium text-[#0F766E]">
              Patient Portal
            </span>
          </div>
        </NavLink>

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar menu"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-[#0F172A] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav
        aria-label="Patient Portal Navigation"
        className="flex-1 p-3.5 space-y-1 overflow-y-auto"
      >
        {navItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/patient/dashboard'}
              onClick={() => {
                if (onCloseMobile) onCloseMobile()
              }}
              className={({ isActive }) =>
                `w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE]/80 shadow-xs'
                    : 'text-slate-600 hover:text-[#0F172A] hover:bg-slate-50 border border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4.5 h-4.5 shrink-0 ${
                      isActive ? 'text-[#2563EB]' : 'text-slate-400'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                  {isActive && (
                    <span
                      className="ml-auto w-1.5 h-1.5 rounded-full bg-[#0F766E]"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* Bottom Logout Action */}
      <div className="p-3.5 border-t border-slate-100">
        <motion.button
          type="button"
          disabled={isLoggingOut}
          whileHover={isLoggingOut ? undefined : { x: 2 }}
          whileTap={isLoggingOut ? undefined : { scale: 0.99 }}
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
        >
          <LogOut className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
          <span>{isLoggingOut ? 'Signing Out...' : 'Logout'}</span>
        </motion.button>
      </div>
    </div>
  )
}

function PatientSidebar({
  onLogout,
  mobileOpen,
  onCloseMobile,
  isLoggingOut = false,
}) {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent onLogout={onLogout} isLoggingOut={isLoggingOut} />
      </aside>

      {/* Mobile Drawer Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#0F172A]/45 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="relative z-10 w-72 max-w-[82vw] h-full shadow-xl"
            >
              <SidebarContent
                onLogout={onLogout}
                onCloseMobile={onCloseMobile}
                isLoggingOut={isLoggingOut}
              />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

export default PatientSidebar
