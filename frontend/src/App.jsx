import { useEffect } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { AnimatePresence, MotionConfig } from 'framer-motion'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import PatientDashboard from './pages/PatientDashboard'
import BookAppointment from './pages/BookAppointment'
import MyAppointments from './pages/MyAppointments'
import Prescriptions from './pages/Prescriptions'
import MedicalHistory from './pages/MedicalHistory'
import PatientProfile from './pages/PatientProfile'
import PatientSettings from './pages/PatientSettings'
import PatientLayout from './components/PatientLayout'
import ProtectedPatientRoute from './components/ProtectedPatientRoute'

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return null
}

function AnimatedRoutes() {
  const location = useLocation()
  const routeKey = location.pathname.startsWith('/patient/')
    ? 'patient-portal'
    : location.pathname

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={routeKey}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedPatientRoute />}>
          <Route element={<PatientLayout />}>
            <Route path="/patient/dashboard" element={<PatientDashboard />} />
            <Route
              path="/patient/book-appointment"
              element={<BookAppointment />}
            />
            <Route path="/patient/appointments" element={<MyAppointments />} />
            <Route path="/patient/prescriptions" element={<Prescriptions />} />
            <Route
              path="/patient/medical-history"
              element={<MedicalHistory />}
            />
            <Route path="/patient/profile" element={<PatientProfile />} />
            <Route path="/patient/settings" element={<PatientSettings />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  )
}

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <ScrollToTop />
        <AnimatedRoutes />
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
