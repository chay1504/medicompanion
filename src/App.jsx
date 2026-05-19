import React, { useEffect, useRef } from 'react'
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { AppProvider, useApp } from './context/AppContext'
import ToastContainer from './components/Toast'
import SOSWidget from './components/SOSWidget'
import Sidebar from './components/Sidebar'
import Landing from './pages/Landing'
import Auth from './pages/Auth'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Prescriptions from './pages/Prescriptions'
import CalendarPage from './pages/Calendar'
import CareTeam from './pages/CareTeam'
import Ambulance from './pages/Ambulance'
import MediBot from './pages/MediBot'

// Medication reminder engine
function MedicationReminder() {
  const { prescriptions, addToast } = useApp()
  const notifiedRef = useRef(new Set())

  useEffect(() => {
    const checkReminders = () => {
      const now = new Date()
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

      prescriptions.filter(p => p.isActive).forEach(p => {
        p.medications.forEach(m => {
          const key = `${p.id}-${m.id}-${hhmm}`
          if (m.time === hhmm && !notifiedRef.current.has(key)) {
            notifiedRef.current.add(key)
            addToast(`💊 Time to take ${m.name} ${m.dosage} (${m.period})`, 'info', 8000)
            // Browser notification
            if (Notification.permission === 'granted') {
              new Notification('MediCompanion — Medication Reminder', {
                body: `Time to take ${m.name} ${m.dosage}`,
                icon: '/favicon.svg',
              })
            }
          }
        })
      })
    }

    // Request permission
    if (Notification.permission === 'default') {
      Notification.requestPermission()
    }

    const interval = setInterval(checkReminders, 30000)
    checkReminders()
    return () => clearInterval(interval)
  }, [prescriptions, addToast])

  return null
}

function AppLayout() {
  const { isLoggedIn, onboarded, loading } = useApp()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-primary-200 border-t-primary-700 rounded-full animate-spin" style={{ borderWidth: 3 }} />
          <p className="text-slate-400 text-sm">Loading MediCompanion...</p>
        </div>
      </div>
    )
  }

  if (!isLoggedIn) return <Navigate to="/auth" replace />
  if (!onboarded) return <Navigate to="/onboarding" replace />

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 min-w-0 w-0 md:overflow-y-auto pt-16 md:pt-0">
        <MedicationReminder />
        <div className="min-h-screen pb-20 md:pb-0">
          <Outlet />
        </div>
        <SOSWidget />
      </div>
    </div>
  )
}

function PublicRoute({ children }) {
  const { isLoggedIn, onboarded, loading } = useApp()
  if (loading) return null
  if (isLoggedIn && onboarded) return <Navigate to="/dashboard" replace />
  return children
}

function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PublicRoute><Landing /></PublicRoute>} />
        <Route path="/auth" element={<PublicRoute><Auth /></PublicRoute>} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/prescriptions" element={<Prescriptions />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/care-team" element={<CareTeam />} />
          <Route path="/ambulance" element={<Ambulance />} />
          <Route path="/medibot" element={<MediBot />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <ToastContainer />
    </BrowserRouter>
  )
}

export default function App() {
  return (
    <AppProvider>
      <Router />
    </AppProvider>
  )
}
