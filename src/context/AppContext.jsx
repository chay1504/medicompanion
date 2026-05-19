import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  getAuth, setAuth, clearAuth,
  getProfile, setProfile,
  isOnboarded, setOnboarded,
  getPrescriptions, setPrescriptions,
  getMedicalLogs, setMedicalLogs,
  seedDemoData,
} from '../utils/storage'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [onboarded, setOnboardedState] = useState(false)
  const [profile, setProfileState] = useState(null)
  const [prescriptions, setPrescriptionsState] = useState([])
  const [medicalLogs, setMedicalLogsState] = useState([])
  const [toasts, setToasts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const auth = getAuth()
    if (auth?.isLoggedIn) {
      setIsLoggedIn(true)
      const p = getProfile()
      setProfileState(p)
      const ob = isOnboarded()
      setOnboardedState(ob)
      if (ob) {
        seedDemoData()
        setPrescriptionsState(getPrescriptions())
        setMedicalLogsState(getMedicalLogs())
      }
    }
    setLoading(false)
  }, [])

  const login = useCallback((username, email = '') => {
    setAuth({ isLoggedIn: true, username, email })
    setIsLoggedIn(true)
    const ob = isOnboarded()
    setOnboardedState(ob)
    if (ob) {
      seedDemoData()
      setPrescriptionsState(getPrescriptions())
      setMedicalLogsState(getMedicalLogs())
    }
  }, [])

  const logout = useCallback(() => {
    clearAuth()
    setIsLoggedIn(false)
    setOnboardedState(false)
    setProfileState(null)
    setPrescriptionsState([])
    setMedicalLogsState([])
  }, [])

  const completeOnboarding = useCallback((profileData) => {
    setProfile(profileData)
    setProfileState(profileData)
    setOnboarded()
    setOnboardedState(true)
    seedDemoData()
    setPrescriptionsState(getPrescriptions())
    setMedicalLogsState(getMedicalLogs())
  }, [])

  const addToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id))
    }, duration)
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const savePrescription = useCallback((rx) => {
    setPrescriptionsState(prev => {
      const exists = prev.find(p => p.id === rx.id)
      const updated = exists ? prev.map(p => p.id === rx.id ? rx : p) : [rx, ...prev]
      setPrescriptions(updated)
      return updated
    })
  }, [])

  const deletePrescription = useCallback((id) => {
    setPrescriptionsState(prev => {
      const updated = prev.filter(p => p.id !== id)
      setPrescriptions(updated)
      return updated
    })
  }, [])

  const toggleActivePrescription = useCallback((id) => {
    setPrescriptionsState(prev => {
      const updated = prev.map(p => ({ ...p, isActive: p.id === id ? !p.isActive : p.isActive }))
      setPrescriptions(updated)
      return updated
    })
  }, [])

  const saveMedicalLog = useCallback((log) => {
    setMedicalLogsState(prev => {
      const exists = prev.find(l => l.id === log.id)
      const updated = exists ? prev.map(l => l.id === log.id ? log : l) : [log, ...prev]
      setMedicalLogs(updated)
      return updated
    })
  }, [])

  const deleteMedicalLog = useCallback((id) => {
    setMedicalLogsState(prev => {
      const updated = prev.filter(l => l.id !== id)
      setMedicalLogs(updated)
      return updated
    })
  }, [])

  const getCareTeam = useCallback(() => {
    const doctors = {}
    medicalLogs.forEach(log => {
      if (!doctors[log.doctorName]) {
        doctors[log.doctorName] = {
          name: log.doctorName,
          specialization: log.specialization,
          phone: log.phone,
          email: log.email,
          hospital: log.hospitalName,
          appointments: [],
        }
      }
      doctors[log.doctorName].appointments.push({
        date: log.date,
        hospital: log.hospitalName,
        time: log.appointmentTime,
        notes: log.notes,
      })
    })
    return Object.values(doctors)
  }, [medicalLogs])

  const value = {
    isLoggedIn, onboarded, profile, prescriptions,
    medicalLogs, toasts, loading,
    login, logout, completeOnboarding,
    addToast, removeToast,
    savePrescription, deletePrescription, toggleActivePrescription,
    saveMedicalLog, deleteMedicalLog, getCareTeam,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
