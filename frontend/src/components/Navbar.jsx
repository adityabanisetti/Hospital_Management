import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Plus, X } from 'lucide-react'

const navLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Find Doctors', href: '#how-it-works' },
  { label: 'Services', href: '#services' },
  { label: 'About Us', href: '#why-choose-us' },
  { label: 'Contact', href: '#contact' },
]

function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const closeMenu = () => setMobileMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
      <nav
        aria-label="Primary Navigation"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4"
      >
        {/* Brand Logo */}
        <a
          href="#home"
          className="flex items-center gap-2.5 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-lg"
        >
          <span className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center shadow-sm transition-colors group-hover:bg-[#115E59]">
            <Plus className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold tracking-tight text-[#0F172A]">
            Medi<span className="text-[#0F766E]">Connect</span>
          </span>
        </a>

        {/* Desktop Navigation Links */}
        <ul className="hidden lg:flex items-center gap-8">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="text-sm font-medium text-slate-600 hover:text-[#0F766E] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] rounded-md px-1 py-1"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        {/* Desktop Action Buttons */}
        <div className="hidden lg:flex items-center gap-3">
          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/login"
              className="inline-block px-4 py-2 text-sm font-semibold text-[#0F172A] hover:text-[#0F766E] rounded-xl border border-slate-200 hover:border-[#0F766E]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
            >
              Login
            </Link>
          </motion.div>
          <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.98 }}>
            <Link
              to="/register"
              className="inline-block px-5 py-2.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-xl shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
            >
              Get Started
            </Link>
          </motion.div>
        </div>

        {/* Mobile Menu Toggle Button */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="lg:hidden inline-flex items-center justify-center p-2 rounded-xl text-slate-700 hover:text-[#0F766E] hover:bg-[#CCFBF1]/40 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
        >
          {mobileMenuOpen ? (
            <X className="w-6 h-6" aria-hidden="true" />
          ) : (
            <Menu className="w-6 h-6" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeInOut' }}
            className="lg:hidden overflow-hidden bg-white border-b border-slate-200"
          >
            <div className="px-4 pt-2 pb-5 space-y-1">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={closeMenu}
                  className="block px-3 py-2.5 rounded-xl text-base font-medium text-slate-700 hover:text-[#0F766E] hover:bg-[#CCFBF1]/35 transition-colors"
                >
                  {link.label}
                </a>
              ))}

              <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="w-full text-center px-4 py-2.5 text-sm font-semibold text-[#0F172A] border border-slate-200 rounded-xl hover:border-[#0F766E]/40 transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-[#0F766E] hover:bg-[#115E59] rounded-xl shadow-sm transition-colors"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar
