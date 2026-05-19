const KEYS = {
  AUTH: 'mc_auth',
  PROFILE: 'mc_profile',
  PRESCRIPTIONS: 'mc_prescriptions',
  MEDICAL_LOGS: 'mc_medical_logs',
  ONBOARDED: 'mc_onboarded',
  DOSE_LOG: 'mc_dose_log',
}

export const storage = {
  get: (key) => {
    try {
      const v = localStorage.getItem(key)
      return v ? JSON.parse(v) : null
    } catch { return null }
  },
  set: (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
  },
  remove: (key) => {
    try { localStorage.removeItem(key) } catch {}
  },
  clear: () => {
    Object.values(KEYS).forEach(k => localStorage.removeItem(k))
  }
}

export const getAuth = () => storage.get(KEYS.AUTH)
export const setAuth = (v) => storage.set(KEYS.AUTH, v)
export const clearAuth = () => storage.remove(KEYS.AUTH)

export const getProfile = () => storage.get(KEYS.PROFILE)
export const setProfile = (v) => storage.set(KEYS.PROFILE, v)

export const isOnboarded = () => !!storage.get(KEYS.ONBOARDED)
export const setOnboarded = () => storage.set(KEYS.ONBOARDED, true)

export const getPrescriptions = () => storage.get(KEYS.PRESCRIPTIONS) || []
export const setPrescriptions = (v) => storage.set(KEYS.PRESCRIPTIONS, v)

export const getMedicalLogs = () => storage.get(KEYS.MEDICAL_LOGS) || []
export const setMedicalLogs = (v) => storage.set(KEYS.MEDICAL_LOGS, v)

export const getDoseLog = () => storage.get(KEYS.DOSE_LOG) || {}
export const setDoseLog = (v) => storage.set(KEYS.DOSE_LOG, v)

export function seedDemoData() {
  const existing = getPrescriptions()
  if (existing.length > 0) return

  setPrescriptions([
    {
      id: 'rx-101',
      name: 'Prescription — May 2026',
      imageUrl: null,
      isActive: true,
      medications: [
        { id: 'm1', name: 'Metformin', dosage: '500mg', time: '08:00', period: 'Morning' },
        { id: 'm2', name: 'Lisinopril', dosage: '10mg', time: '14:00', period: 'Afternoon' },
        { id: 'm3', name: 'Atorvastatin', dosage: '20mg', time: '21:00', period: 'Night' },
      ],
      durationDays: 30,
      startDate: '2026-05-01',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rx-102',
      name: 'Prescription — Apr 2026',
      imageUrl: null,
      isActive: false,
      medications: [
        { id: 'm4', name: 'Amoxicillin', dosage: '250mg', time: '09:00', period: 'Morning' },
        { id: 'm5', name: 'Ibuprofen', dosage: '400mg', time: '20:00', period: 'Night' },
      ],
      durationDays: 7,
      startDate: '2026-04-15',
      createdAt: new Date().toISOString(),
    },
  ])

  setMedicalLogs([
    {
      id: 'log-1',
      date: '2026-05-20',
      hospitalName: 'City General Hospital',
      doctorName: 'Dr. Sarah Jenkins',
      specialization: 'Cardiologist',
      phone: '+1-555-0199',
      email: 'sarah.jenkins@cityhospital.com',
      appointmentTime: '11:00 AM',
      reports: [],
      notes: 'Routine check-up. BP 130/85. Continue current medication.',
    },
    {
      id: 'log-2',
      date: '2026-05-08',
      hospitalName: 'Northside Medical Center',
      doctorName: 'Dr. Raj Patel',
      specialization: 'Endocrinologist',
      phone: '+1-555-0234',
      email: 'raj.patel@northside.com',
      appointmentTime: '09:30 AM',
      reports: [],
      notes: 'HbA1c at 6.8%. Metformin dosage maintained.',
    },
    {
      id: 'log-3',
      date: '2026-04-15',
      hospitalName: 'City General Hospital',
      doctorName: 'Dr. Sarah Jenkins',
      specialization: 'Cardiologist',
      phone: '+1-555-0199',
      email: 'sarah.jenkins@cityhospital.com',
      appointmentTime: '10:00 AM',
      reports: [],
      notes: 'ECG normal. Follow-up in 6 weeks.',
    },
  ])
}
