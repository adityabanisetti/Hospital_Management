import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import whyChooseUsImg from '../assets/images/why-choose-us.svg'

const benefits = [
  {
    title: 'Easy appointment scheduling',
    detail: 'Pick your preferred department, doctor, and open time slot in moments.',
  },
  {
    title: 'Verified doctor profiles',
    detail: 'Review qualifications, specialties, and consultation hours before booking.',
  },
  {
    title: 'Secure patient information',
    detail: 'Protected patient records built with privacy and safe data handling in mind.',
  },
  {
    title: 'Convenient digital prescriptions',
    detail: 'View and save your treatment instructions anytime from your portal.',
  },
  {
    title: 'Simple appointment management',
    detail: 'Reschedule, track upcoming visits, and review past consultations effortlessly.',
  },
]

function WhyChooseUs() {
  return (
    <section id="why-choose-us" className="bg-white py-16 sm:py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          {/* Left Column: Healthcare Illustration */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <div className="rounded-3xl bg-slate-50 border border-slate-200/80 p-3 sm:p-4 shadow-sm">
              <img
                src={whyChooseUsImg}
                alt="Verified doctor profiles, secure patient records, and digital prescriptions in MediConnect"
                className="w-full h-auto rounded-2xl block"
              />
            </div>
          </motion.div>

          {/* Right Column: Value Proposition & Checklist */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: 'easeOut' }}
            className="lg:col-span-6"
          >
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#CCFBF1] text-[#0F766E] text-xs font-semibold tracking-wide uppercase">
              Why Choose Us
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
              Why Choose MediConnect?
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              Designed around patient comfort and clarity, MediConnect removes
              unnecessary friction between finding the right doctor and receiving
              timely care.
            </p>

            <ul className="mt-8 space-y-4">
              {benefits.map((benefit, index) => (
                <motion.li
                  key={benefit.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: index * 0.07 }}
                  className="flex items-start gap-3.5"
                >
                  <span className="mt-0.5 w-6 h-6 rounded-full bg-[#CCFBF1] text-[#0F766E] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.75]" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-[#0F172A]">
                      {benefit.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      {benefit.detail}
                    </p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  )
}

export default WhyChooseUs
