import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Pill, CalendarDays, Users, Ambulance, Bot,
  CheckCircle, Clock, ArrowRight, AlertTriangle,
  TrendingUp, Activity, Heart
} from 'lucide-react'
import { useApp } from '../context/AppContext'

function timeGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

function getTodayMeds(prescriptions) {
  const meds = []
  prescriptions.filter(p => p.isActive).forEach(p => {
    p.medications.forEach(m => {
      meds.push({ ...m, rxName: p.name, rxId: p.id })
    })
  })
  return meds.sort((a, b) => a.time.localeCompare(b.time))
}

function isMedDue(time) {
  const [h, min] = time.split(':').map(Number)
  const now = new Date()
  const medTime = new Date()
  medTime.setHours(h, min, 0, 0)
  const diff = medTime - now
  return diff > -30 * 60000 && diff < 60 * 60000
}

function isMedPast(time) {
  const [h, min] = time.split(':').map(Number)
  const now = new Date()
  return now.getHours() * 60 + now.getMinutes() > h * 60 + min + 30
}

function formatTime(time) {
  const [h, min] = time.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 || 12
  return `${h12}:${String(min).padStart(2, '0')} ${period}`
}

const quickLinks = [
  { to: '/prescriptions', icon: Pill, label: 'Prescriptions', color: 'bg-blue-50 text-blue-600 border-blue-100', desc: 'Manage your meds' },
  { to: '/calendar', icon: CalendarDays, label: 'Appointments', color: 'bg-emerald-50 text-emerald-600 border-emerald-100', desc: 'View your schedule' },
  { to: '/care-team', icon: Users, label: 'Care Team', color: 'bg-purple-50 text-purple-600 border-purple-100', desc: 'Your doctors' },
  { to: '/ambulance', icon: Ambulance, label: 'Ambulance', color: 'bg-red-50 text-red-600 border-red-100', desc: 'Emergency dispatch' },
  { to: '/medibot', icon: Bot, label: 'MediBot', color: 'bg-teal-50 text-teal-600 border-teal-100', desc: 'Ask health questions' },
]

export default function Dashboard() {
  const { profile, prescriptions, medicalLogs } = useApp()
  const navigate = useNavigate()

  const todayMeds = useMemo(() => getTodayMeds(prescriptions), [prescriptions])
  const activePrescriptions = prescriptions.filter(p => p.isActive)
  const upcomingLogs = medicalLogs
    .filter(l => new Date(l.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 3)

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto page-enter">
      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-slate-400 mb-1">{today}</p>
        <h1 className="text-2xl font-bold text-slate-900">
          {timeGreeting()}{profile?.name ? `, ${profile.name.split(' ')[0]}` : ''}
        </h1>
        <p className="text-slate-500 mt-1">
          {activePrescriptions.length > 0
            ? `You have ${todayMeds.length} medications scheduled today.`
            : 'No active prescriptions. Add one to get started.'}
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Active Medications', value: todayMeds.length, icon: Pill, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Prescriptions', value: prescriptions.length, icon: Activity, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Upcoming Visits', value: upcomingLogs.length, icon: CalendarDays, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Care Team', value: new Set(medicalLogs.map(l => l.doctorName)).size, icon: Users, color: 'text-teal-600', bg: 'bg-teal-50' },
        ].map((s, i) => (
          <div key={i} className="card p-4">
            <div className="flex items-start justify-between mb-3">
              <div className={`w-9 h-9 ${s.bg} rounded-xl flex items-center justify-center`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
              <TrendingUp className="w-3.5 h-3.5 text-slate-300" />
            </div>
            <div className="text-2xl font-black text-slate-900">{s.value}</div>
            <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's meds */}
        <div className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-semibold text-slate-800">Today's Medication Schedule</h2>
            <button
              onClick={() => navigate('/prescriptions')}
              className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
            >
              Manage <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {todayMeds.length === 0 ? (
            <div className="text-center py-10">
              <Pill className="w-10 h-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500 text-sm font-medium">No medications scheduled</p>
              <p className="text-slate-400 text-xs mt-1 mb-4">Upload a prescription to get started</p>
              <button onClick={() => navigate('/prescriptions')} className="btn-primary text-sm py-2 px-4">
                Add Prescription
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {todayMeds.map((med, i) => {
                const due = isMedDue(med.time)
                const past = isMedPast(med.time)
                return (
                  <div
                    key={i}
                    className={`flex items-center gap-4 p-3 rounded-xl border transition-colors ${
                      due ? 'border-amber-200 bg-amber-50' :
                      past ? 'border-slate-100 bg-slate-50' :
                      'border-slate-100 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      past ? 'bg-emerald-100' : due ? 'bg-amber-100' : 'bg-blue-50'
                    }`}>
                      {past ? (
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                      ) : due ? (
                        <AlertTriangle className="w-4 h-4 text-amber-500" />
                      ) : (
                        <Pill className="w-4 h-4 text-blue-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold text-sm ${past ? 'text-slate-400' : 'text-slate-800'}`}>
                        {med.name}
                        <span className="font-normal text-slate-500 ml-1.5">{med.dosage}</span>
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">{med.rxName}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div className={`text-sm font-semibold ${due ? 'text-amber-600' : past ? 'text-slate-400' : 'text-slate-600'}`}>
                        {formatTime(med.time)}
                      </div>
                      <div className={`text-xs mt-0.5 ${due ? 'text-amber-500 font-medium' : 'text-slate-400'}`}>
                        {past ? 'Taken' : due ? 'Due now' : med.period}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Profile snapshot */}
          {profile && (
            <div className="card p-5">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 bg-primary-700 rounded-full flex items-center justify-center text-white font-bold">
                  {(profile.name || 'U')[0].toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{profile.name}</p>
                  <p className="text-xs text-slate-500">{profile.age} yrs · {profile.gender}</p>
                </div>
              </div>
              {profile.diseases?.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-slate-500 mb-2">Conditions</p>
                  <div className="flex flex-wrap gap-1.5">
                    {profile.diseases.map((d, i) => (
                      <span key={i} className="tag">{d}</span>
                    ))}
                  </div>
                </div>
              )}
              {profile.emergencyContacts?.length > 0 && (
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <p className="text-xs font-medium text-slate-500 mb-1">Emergency contacts</p>
                  <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    {profile.emergencyContacts.length} contact{profile.emergencyContacts.length !== 1 ? 's' : ''} configured
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Upcoming appointments */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800 text-sm">Upcoming Visits</h3>
              <button onClick={() => navigate('/calendar')} className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </button>
            </div>
            {upcomingLogs.length === 0 ? (
              <div className="text-center py-4">
                <CalendarDays className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                <p className="text-xs text-slate-400">No upcoming appointments</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingLogs.map((log, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Heart className="w-4 h-4 text-emerald-500" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-700 truncate">{log.doctorName}</p>
                      <p className="text-xs text-slate-400 truncate">{log.hospitalName}</p>
                      <p className="text-xs text-primary-600 font-medium mt-0.5">
                        {new Date(log.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {log.appointmentTime}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick nav */}
      <div className="mt-8">
        <h2 className="font-semibold text-slate-700 text-sm mb-4">Quick Access</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {quickLinks.map(({ to, icon: Icon, label, color, desc }) => (
            <button
              key={to}
              onClick={() => navigate(to)}
              className={`card p-4 flex flex-col items-center text-center hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5 border ${color.split(' ')[2] || 'border-slate-100'} group`}
            >
              <div className={`w-10 h-10 ${color.split(' ').slice(0, 2).join(' ')} rounded-xl flex items-center justify-center mb-2.5 group-hover:scale-110 transition-transform`}>
                <Icon className="w-5 h-5" />
              </div>
              <p className="font-semibold text-slate-800 text-xs">{label}</p>
              <p className="text-slate-400 text-xs mt-0.5 hidden sm:block">{desc}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
