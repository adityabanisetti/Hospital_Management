import { motion } from 'framer-motion'
import {
  CalendarCheck,
  ClipboardList,
  FileText,
  Stethoscope,
} from 'lucide-react'

const services = [
  {
    icon: Stethoscope,
    title: 'Find Qualified Doctors',
    description:
      'Browse experienced specialists across departments with transparent credentials and availability.',
  },
  {
    icon: CalendarCheck,
    title: 'Easy Appointment Booking',
    description:
      'Select a convenient date and time slot in seconds with instant booking confirmation.',
  },
  {
    icon: FileText,
    title: 'Digital Prescriptions',
    description:
      'Access clear, downloadable prescriptions right after your consultation without paper clutter.',
  },
  {
    icon: ClipboardList,
    title: 'Medical History Management',
    description:
      'Keep past visits, lab notes, and care summaries organized securely in one central timeline.',
  },
]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: 'easeOut' },
  },
}

function Services() {
  return (
    <section
      id="services"
      className="bg-slate-50 py-16 sm:py-20 lg:py-24 border-y border-slate-100"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="text-center max-w-2xl mx-auto"
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-semibold tracking-wide uppercase">
            Our Services
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            Healthcare Made Simple
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-slate-600">
            Everything you need to connect with hospital care teams and manage
            your appointments smoothly.
          </p>
        </motion.div>

        {/* Staggered Service Cards Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {services.map((service) => {
            const Icon = service.icon
            return (
              <motion.article
                key={service.title}
                variants={cardVariants}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="w-12 h-12 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center mb-5">
                  <Icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-[#0F172A]">
                  {service.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {service.description}
                </p>
              </motion.article>
            )
          })}
        </motion.div>
      </div>
    </section>
  )
}

export default Services
