import { motion } from 'framer-motion'
import { Star } from 'lucide-react'

const sampleTestimonials = [
  {
    name: 'Aarav Patel',
    initials: 'AP',
    rating: 5,
    quote:
      'Booking an appointment with a specialist used to take multiple phone calls. With MediConnect, I checked open slots and confirmed my visit in two minutes.',
  },
  {
    name: 'Emily Carter',
    initials: 'EC',
    rating: 5,
    quote:
      'Having my digital prescriptions and past appointment notes in one place made my follow-up visit stress-free and easy to prepare for.',
  },
  {
    name: 'Daniel Brooks',
    initials: 'DB',
    rating: 5,
    quote:
      'The interface is clean and straightforward. I helped my parents schedule their checkups from home without any confusion.',
  },
]

function Testimonials() {
  return (
    <section id="testimonials" className="bg-white py-16 sm:py-20 lg:py-24">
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
            Sample Patient Stories
          </span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#0F172A]">
            Designed for Real Patient Peace of Mind
          </h2>
          <p className="mt-3.5 text-sm sm:text-base text-slate-600">
            Sample testimonials illustrating how patients experience the
            MediConnect appointment portal.
          </p>
        </motion.div>

        {/* Testimonial Cards */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {sampleTestimonials.map((item, index) => (
            <motion.article
              key={item.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.1 }}
              className="bg-slate-50/70 rounded-2xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between"
            >
              <div>
                {/* Star Rating & Sample Tag */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div
                    className="flex items-center gap-1"
                    aria-label={`${item.rating} out of 5 stars`}
                  >
                    {Array.from({ length: item.rating }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className="w-4 h-4 fill-[#0F766E] text-[#0F766E]"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-slate-500 bg-white px-2.5 py-0.5 rounded-full border border-slate-200">
                    Sample Review
                  </span>
                </div>

                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
              </div>

              {/* Patient Info */}
              <div className="mt-6 pt-4 border-t border-slate-200/70 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#CCFBF1] text-[#0F766E] font-semibold text-sm flex items-center justify-center shrink-0">
                  {item.initials}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0F172A]">
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">Sample Patient Profile</p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Testimonials
