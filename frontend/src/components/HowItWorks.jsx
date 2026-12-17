import { motion } from 'framer-motion'
import { CalendarCheck, Search, UserPlus } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: UserPlus,
    title: 'Create Your Account',
    description:
      'Sign up in under a minute with your basic patient details to unlock your personal portal.',
  },
  {
    number: '02',
    icon: Search,
    title: 'Find Your Doctor',
    description:
      'Search by specialty, department, or availability to choose the doctor who fits your needs.',
  },
  {
    number: '03',
    icon: CalendarCheck,
    title: 'Book Your Appointment',
    description:
      'Confirm your preferred date and time slot and receive instant confirmation and reminders.',
  },
]

function HowItWorks() {
  return (
    <section
      id="how-it-works"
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
            Simple Process
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            How It Works
          </h2>
          <p className="mt-3.5 text-base sm:text-lg text-slate-600">
            Schedule your next hospital visit in three straightforward steps.
          </p>
        </motion.div>

        {/* 3-Step Timeline / Cards */}
        <div className="relative mt-12">
          {/* Desktop Connecting Line */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-11 left-[16%] right-[16%] h-0.5 bg-slate-200"
          />

          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 relative">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <motion.article
                  key={step.number}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: index * 0.12 }}
                  className="bg-white rounded-2xl p-6 sm:p-7 border border-slate-200/80 shadow-sm text-center flex flex-col items-center relative"
                >
                  {/* Step Number Circle */}
                  <div className="w-12 h-12 rounded-full bg-[#0F766E] text-white font-bold text-sm flex items-center justify-center shadow-sm ring-4 ring-white mb-5">
                    {step.number}
                  </div>

                  <div className="w-11 h-11 rounded-xl bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>

                  <h3 className="text-lg font-semibold text-[#0F172A]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {step.description}
                  </p>
                </motion.article>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
