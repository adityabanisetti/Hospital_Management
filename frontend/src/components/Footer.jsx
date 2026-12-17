import { Mail, MapPin, Phone, Plus } from 'lucide-react'

function FacebookIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  )
}

function TwitterIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  )
}

function LinkedinIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

function InstagramIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

const quickLinks = [
  { label: 'Home', href: '#home' },
  { label: 'Find Doctors', href: '#how-it-works' },
  { label: 'Services', href: '#services' },
  { label: 'About Us', href: '#why-choose-us' },
  { label: 'Testimonials', href: '#testimonials' },
]

const serviceLinks = [
  { label: 'Find Qualified Doctors', href: '#services' },
  { label: 'Appointment Booking', href: '#services' },
  { label: 'Digital Prescriptions', href: '#services' },
  { label: 'Medical History', href: '#services' },
]

const socialLinks = [
  { label: 'Facebook', icon: FacebookIcon, href: '#contact' },
  { label: 'Twitter', icon: TwitterIcon, href: '#contact' },
  { label: 'LinkedIn', icon: LinkedinIcon, href: '#contact' },
  { label: 'Instagram', icon: InstagramIcon, href: '#contact' },
]

function Footer() {
  return (
    <footer id="contact" className="bg-[#0F172A] text-slate-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Description */}
          <div className="lg:col-span-4">
            <a
              href="#home"
              className="inline-flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFBF1] rounded-lg"
            >
              <span className="w-9 h-9 rounded-xl bg-[#0F766E] text-white flex items-center justify-center">
                <Plus className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
              </span>
              <span className="text-xl font-bold tracking-tight text-white">
                Medi<span className="text-[#CCFBF1]">Connect</span>
              </span>
            </a>

            <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-sm">
              Your trusted hospital appointment portal for discovering qualified
              doctors, scheduling visits, and managing medical records securely.
            </p>

            {/* Social Media Icons */}
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => {
                const Icon = social.icon
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    aria-label={social.label}
                    className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-[#0F766E] text-slate-300 hover:text-white flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#CCFBF1]"
                  >
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </a>
                )
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-[#CCFBF1] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-sm text-slate-400 hover:text-[#CCFBF1] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Placeholders */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin
                  className="w-4 h-4 text-[#CCFBF1] mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>120 HealthTech Plaza, Suite 400</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone
                  className="w-4 h-4 text-[#CCFBF1] shrink-0"
                  aria-hidden="true"
                />
                <span>+1 (555) 234-5678</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail
                  className="w-4 h-4 text-[#CCFBF1] shrink-0"
                  aria-hidden="true"
                />
                <span>support@mediconnect.example</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>&copy; {new Date().getFullYear()} MediConnect. All rights reserved.</p>
          <p>Hospital Appointment Portal • Designed for patient-first care</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
