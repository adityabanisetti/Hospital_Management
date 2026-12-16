import { motion } from 'framer-motion'
import { ShieldCheck, Stethoscope, User } from 'lucide-react'

const roles = [
  {
    id: 'patient',
    label: 'Patient',
    description: 'Book visits & view care records',
    icon: User,
  },
  {
    id: 'doctor',
    label: 'Doctor',
    description: 'Manage schedule & consultations',
    icon: Stethoscope,
  },
  {
    id: 'admin',
    label: 'Admin',
    description: 'Oversee hospital operations',
    icon: ShieldCheck,
  },
]

function RoleSelector({ selectedRole, onSelectRole, label = 'Select Your Role' }) {
  return (
    <div>
      <span
        id="role-selector-label"
        className="block text-sm font-medium text-[#0F172A] mb-2"
      >
        {label}
      </span>

      <div
        role="radiogroup"
        aria-labelledby="role-selector-label"
        className="grid grid-cols-3 gap-2.5"
      >
        {roles.map((role) => {
          const Icon = role.icon
          const isSelected = selectedRole === role.id

          return (
            <motion.button
              key={role.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelectRole(role.id)}
              className={`relative flex flex-col items-center justify-center text-center px-3 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-1 ${
                isSelected
                  ? 'border-[#0F766E] bg-[#CCFBF1]/45 text-[#0F766E] shadow-xs'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-[#0F766E]/40 hover:bg-slate-50'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-lg flex items-center justify-center mb-1.5 transition-colors ${
                  isSelected
                    ? 'bg-[#0F766E] text-white'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
              </span>
              <span>{role.label}</span>
            </motion.button>
          )
        })}
      </div>

      {/* Concise helper text for active role */}
      <p className="mt-2 text-xs text-slate-500">
        {roles.find((role) => role.id === selectedRole)?.description}
      </p>
    </div>
  )
}

export default RoleSelector
