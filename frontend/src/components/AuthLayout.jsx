import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle2, Plus, ShieldCheck } from 'lucide-react'

const highlights = [
  'Book appointments with verified specialists in minutes',
  'Role-based access tailored for Patients, Doctors, and Admins',
  'Prepared for secure Firebase Authentication integration',
]

function AuthLayout({ title, subtitle, badge, children }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="min-h-screen bg-slate-50 text-[#0F172A] flex flex-col lg:flex-row"
    >
      {/* Left Healthcare Info Panel (Desktop) */}
      <aside className="hidden lg:flex lg:w-[44%] xl:w-[42%] bg-[#0F766E] text-white p-10 xl:p-14 flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#CCFBF1]/15"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -left-20 w-72 h-72 rounded-full bg-[#CCFBF1]/10"
        />

        <div className="relative">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFBF1] rounded-lg"
          >
            <span className="w-10 h-10 rounded-xl bg-white text-[#0F766E] flex items-center justify-center shadow-sm">
              <Plus className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
            </span>
            <span className="text-2xl font-bold tracking-tight text-white">
              Medi<span className="text-[#CCFBF1]">Connect</span>
            </span>
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-14"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/15 text-[#CCFBF1] text-xs font-semibold tracking-wide uppercase">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              Trusted Hospital Portal
            </span>
            <h2 className="mt-5 text-3xl xl:text-4xl font-bold leading-tight">
              Connected Care for Patients, Doctors &amp; Care Teams.
            </h2>
            <p className="mt-4 text-base text-[#CCFBF1]/90 leading-relaxed max-w-md">
              Access your MediConnect portal with role-specific workflows
              designed for clear scheduling, secure records, and effortless
              hospital coordination.
            </p>

            <ul className="mt-8 space-y-4">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-white/95">
                  <CheckCircle2
                    className="w-5 h-5 text-[#CCFBF1] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        <div className="relative pt-8 border-t border-white/15 flex items-center justify-between text-xs text-[#CCFBF1]/85">
          <span>&copy; {new Date().getFullYear()} MediConnect Portal</span>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-medium text-white hover:text-[#CCFBF1] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            Back to Home
          </Link>
        </div>
      </aside>

      {/* Right Auth Form Container */}
      <div className="flex-1 flex flex-col justify-between px-4 py-6 sm:px-8 lg:px-12">
        {/* Top Bar for Mobile & Tablet */}
        <header className="flex items-center justify-between max-w-lg w-full mx-auto lg:max-w-xl">
          <Link
            to="/"
            className="lg:hidden inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg"
          >
            <span className="w-8 h-8 rounded-lg bg-[#0F766E] text-white flex items-center justify-center">
              <Plus className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
            </span>
            <span className="text-lg font-bold tracking-tight text-[#0F172A]">
              Medi<span className="text-[#0F766E]">Connect</span>
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F766E] transition-colors ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg px-2 py-1"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Back to Home
          </Link>
        </header>

        {/* Centered Form Card */}
        <main className="my-auto py-8 w-full max-w-lg lg:max-w-xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8"
          >
            {badge && (
              <span className="inline-block px-3 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-semibold mb-3">
                {badge}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A]">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-sm sm:text-base text-slate-600">
                {subtitle}
              </p>
            )}

            <div className="mt-6">{children}</div>
          </motion.div>
        </main>

        <footer className="text-center text-xs text-slate-500 max-w-lg mx-auto w-full lg:hidden">
          &copy; {new Date().getFullYear()} MediConnect. All rights reserved.
        </footer>
      </div>
    </motion.div>
  )
}

export default AuthLayout
