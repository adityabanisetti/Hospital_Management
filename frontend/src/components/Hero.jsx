import { motion, useReducedMotion } from 'framer-motion'
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Stethoscope,
} from 'lucide-react'
import heroHealthcareImg from '../assets/images/hero-healthcare.svg'

const trustIndicators = [
  { icon: Clock, label: 'Easy Booking' },
  { icon: Stethoscope, label: 'Trusted Doctors' },
  { icon: ShieldCheck, label: 'Secure Access' },
]

function Hero() {
  const prefersReducedMotion = useReducedMotion()

  return (
    <section
      id="home"
      className="relative bg-white pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-20 lg:pb-24 overflow-hidden"
    >
      {/* Subtle decorative teal accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-96 h-96 rounded-full bg-[#CCFBF1]/45 blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Text Content & CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="lg:col-span-6 text-center lg:text-left"
          >
            <motion.span
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#CCFBF1] text-[#0F766E] text-sm font-semibold mb-6"
            >
              <span className="w-2 h-2 rounded-full bg-[#0F766E]" aria-hidden="true" />
              Your Health, Our Priority
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.12 }}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0F172A] leading-tight"
            >
              Better Healthcare, Just One Click Away.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2 }}
              className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto lg:mx-0"
            >
              MediConnect makes it simple to find qualified specialists, compare
              available time slots, and book your hospital appointments online in
              minutes—without the waiting room hassle.
            </motion.p>

            {/* Primary & Secondary CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28 }}
              className="mt-8 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5"
            >
              <motion.a
                href="#how-it-works"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#0F766E] hover:bg-[#115E59] text-white font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
              >
                <CalendarCheck className="w-5 h-5" aria-hidden="true" />
                Book an Appointment
              </motion.a>

              <motion.a
                href="#services"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-[#CCFBF1]/30 text-[#0F766E] border border-[#0F766E]/25 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
              >
                Explore Doctors
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.a>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.36 }}
              className="mt-9 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-3"
            >
              {trustIndicators.map((item) => {
                const Icon = item.icon
                return (
                  <div
                    key={item.label}
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-600"
                  >
                    <Icon className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
                    <span>{item.label}</span>
                  </div>
                )
              })}
            </motion.div>
          </motion.div>

          {/* Right Column: Healthcare Illustration & Floating Status Cards */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut', delay: 0.15 }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-3xl bg-[#F8FAFC] border border-slate-200/80 p-3 sm:p-4 shadow-md">
              <img
                src={heroHealthcareImg}
                alt="Doctor consulting with digital patient appointment schedule in MediConnect"
                className="w-full h-auto rounded-2xl block"
              />

              {/* Subtle Floating Appointment Card */}
              <motion.div
                animate={prefersReducedMotion ? undefined : { y: [0, -6, 0] }}
                transition={
                  prefersReducedMotion
                    ? undefined
                    : { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
                }
                className="mt-3 sm:mt-0 sm:absolute sm:-bottom-5 sm:left-4 bg-white rounded-2xl border border-slate-200/90 shadow-lg p-3.5 flex items-center gap-3 max-w-xs"
              >
                <span className="w-10 h-10 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center shrink-0">
                  <CalendarCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-xs font-semibold text-[#0F172A] truncate">
                      Next Appointment
                    </p>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#CCFBF1] text-[#0F766E] text-[11px] font-semibold">
                      <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                      Confirmed
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">
                    Today, 10:30 AM • General Medicine
                  </p>
                </div>
              </motion.div>

              {/* Small Doctor Availability Card */}
              <motion.div
                animate={prefersReducedMotion ? undefined : { y: [0, 6, 0] }}
                transition={
                  prefersReducedMotion
                    ? undefined
                    : {
                        duration: 5,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 0.6,
                      }
                }
                className="mt-2.5 sm:mt-0 sm:absolute sm:-top-5 sm:right-4 bg-white rounded-2xl border border-slate-200/90 shadow-lg px-4 py-3 flex items-center gap-3"
              >
                <span className="relative flex h-3 w-3 shrink-0">
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#0F766E]" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-[#0F172A]">
                    Doctors Available
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Same-day slots open
                  </p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default Hero
