import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'

function CallToAction() {
  return (
    <section
      id="cta"
      className="bg-slate-50 py-16 sm:py-20 lg:py-24 border-t border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-3xl bg-[#0F766E] px-6 py-12 sm:px-12 sm:py-16 text-center shadow-lg"
        >
          {/* Subtle Decorative Accents */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-16 -left-16 w-56 h-56 rounded-full bg-[#CCFBF1]/15"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 -right-16 w-64 h-64 rounded-full bg-[#CCFBF1]/15"
          />

          <div className="relative max-w-2xl mx-auto">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Take the First Step Towards Better Health
            </h2>
            <p className="mt-4 text-base sm:text-lg text-[#CCFBF1] leading-relaxed">
              Join MediConnect to browse trusted specialists, schedule hospital
              appointments at your convenience, and keep your care records
              within reach.
            </p>

            <div className="mt-8 flex justify-center">
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-white hover:bg-[#CCFBF1] text-[#0F766E] font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F766E]"
                >
                  Get Started Today
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

export default CallToAction
