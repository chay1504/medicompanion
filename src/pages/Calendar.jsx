import React, { useState, useMemo } from 'react'
import {
  ChevronLeft, ChevronRight, Plus, Calendar,
  Building2 as Hospital, User, Clock, Phone, FileText, X, Check, Trash2, Eye
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'

function genId(p = 'log') { return `${p}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}` }

function getDaysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate()
}

function getFirstDayOfMonth(year, month) {
  return new Date(year, month, 1).getDay()
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

function buildCalendarGrid(year, month) {
  const totalDays = getDaysInMonth(year, month)
  const firstDay = getFirstDayOfMonth(year, month)
  const prevDays = getDaysInMonth(year, month - 1)
  const cells = []

  for (let i = firstDay - 1; i >= 0; i--) {
    cells.push({ day: prevDays - i, month: month - 1, year: month === 0 ? year - 1 : year, other: true })
  }
  for (let d = 1; d <= totalDays; d++) {
    cells.push({ day: d, month, year, other: false })
  }
  while (cells.length < 42) {
    cells.push({ day: cells.length - totalDays - firstDay + 1, month: month + 1, year: month === 11 ? year + 1 : year, other: true })
  }
  return cells
}

function formatDate(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

const SPECIALIZATIONS = ['General Physician', 'Cardiologist', 'Endocrinologist', 'Neurologist', 'Orthopedic', 'Dermatologist', 'Ophthalmologist', 'ENT Specialist', 'Pulmonologist', 'Other']

export default function CalendarPage() {
  const { medicalLogs, saveMedicalLog, deleteMedicalLog, addToast } = useApp()
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [selectedDate, setSelectedDate] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [viewLog, setViewLog] = useState(null)
  const [saving, setSaving] = useState(false)

  const emptyForm = {
    hospitalName: '',
    doctorName: '',
    specialization: '',
    phone: '',
    email: '',
    appointmentTime: '',
    notes: '',
    reports: [],
  }
  const [form, setForm] = useState(emptyForm)

  const cells = useMemo(() => buildCalendarGrid(viewYear, viewMonth), [viewYear, viewMonth])

  const logsMap = useMemo(() => {
    const m = {}
    medicalLogs.forEach(l => {
      if (!m[l.date]) m[l.date] = []
      m[l.date].push(l)
    })
    return m
  }, [medicalLogs])

  const prevMonth = () => {
    if (viewMonth === 0) { setViewYear(y => y - 1); setViewMonth(11) }
    else setViewMonth(m => m - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 11) { setViewYear(y => y + 1); setViewMonth(0) }
    else setViewMonth(m => m + 1)
  }

  const openAddModal = (date) => {
    setSelectedDate(date)
    setForm(emptyForm)
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.hospitalName.trim() || !form.doctorName.trim()) {
      addToast('Hospital and doctor name are required.', 'warning')
      return
    }
    setSaving(true)
    await new Promise(r => setTimeout(r, 600))
    saveMedicalLog({ ...form, id: genId(), date: selectedDate })
    addToast('Appointment logged!', 'success')
    setSaving(false)
    setModalOpen(false)
  }

  const handleDelete = (id) => {
    if (!confirm('Remove this appointment?')) return
    deleteMedicalLog(id)
    addToast('Appointment removed.', 'info')
    setViewLog(null)
  }

  const selectedDateLogs = selectedDate ? (logsMap[selectedDate] || []) : []

  return (
    <div className="p-6 lg:p-8 max-w-6xl mx-auto page-enter">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments & Logs</h1>
          <p className="text-slate-500 text-sm mt-1">{medicalLogs.length} appointment{medicalLogs.length !== 1 ? 's' : ''} logged</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 card p-6">
          {/* Month nav */}
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-semibold text-slate-800 text-lg">{MONTHS[viewMonth]} {viewYear}</h2>
            <div className="flex items-center gap-1">
              <button onClick={prevMonth} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => { setViewYear(today.getFullYear()); setViewMonth(today.getMonth()) }}
                className="px-3 h-8 rounded-lg text-xs font-medium text-primary-600 hover:bg-primary-50 transition-colors"
              >
                Today
              </button>
              <button onClick={nextMonth} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 transition-colors">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday headers */}
          <div className="grid grid-cols-7 mb-2">
            {WEEKDAYS.map(d => (
              <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
            ))}
          </div>

          {/* Days grid */}
          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, i) => {
              const dateStr = formatDate(cell.year, cell.month, cell.day)
              const isToday = !cell.other &&
                cell.day === today.getDate() &&
                cell.month === today.getMonth() &&
                cell.year === today.getFullYear()
              const hasEvent = !!logsMap[dateStr]
              const isSelected = selectedDate === dateStr

              return (
                <div
                  key={i}
                  onClick={() => { setSelectedDate(dateStr); }}
                  className={`
                    cal-day
                    ${isToday ? 'cal-day-today' : ''}
                    ${cell.other ? 'cal-day-other-month' : ''}
                    ${hasEvent ? 'cal-day-has-event' : ''}
                    ${isSelected && !isToday ? 'bg-primary-50 text-primary-700' : ''}
                    ${!cell.other && !isToday ? 'text-slate-700' : ''}
                  `}
                >
                  <span className="text-xs font-medium">{cell.day}</span>
                  {hasEvent && !cell.other && (
                    <div className="absolute bottom-0.5 left-1/2 -translate-x-1/2 flex gap-0.5">
                      {logsMap[dateStr].slice(0, 3).map((_, j) => (
                        <div key={j} className={`w-1 h-1 rounded-full ${isToday ? 'bg-white' : 'bg-teal-500'}`} />
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Day sidebar */}
        <div className="space-y-4">
          {selectedDate ? (
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Selected</p>
                  <h3 className="font-semibold text-slate-800">
                    {new Date(selectedDate + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                  </h3>
                </div>
                <button
                  onClick={() => openAddModal(selectedDate)}
                  className="w-8 h-8 bg-primary-700 text-white rounded-lg flex items-center justify-center hover:bg-primary-800 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {selectedDateLogs.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="w-8 h-8 text-slate-200 mx-auto mb-2" />
                  <p className="text-xs text-slate-400 mb-3">No appointments logged</p>
                  <button onClick={() => openAddModal(selectedDate)} className="btn-primary text-xs py-2 px-4">
                    <Plus className="w-3 h-3 inline mr-1" /> Log Appointment
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedDateLogs.map(log => (
                    <div key={log.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-800 text-sm">{log.doctorName}</p>
                          <p className="text-xs text-slate-500">{log.specialization}</p>
                          <p className="text-xs text-slate-400 mt-1">{log.hospitalName}</p>
                          {log.appointmentTime && (
                            <p className="text-xs text-primary-600 font-medium mt-1 flex items-center gap-1">
                              <Clock className="w-3 h-3" />{log.appointmentTime}
                            </p>
                          )}
                        </div>
                        <div className="flex gap-1 flex-shrink-0">
                          <button onClick={() => setViewLog(log)} className="w-7 h-7 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg flex items-center justify-center">
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button onClick={() => handleDelete(log.id)} className="w-7 h-7 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg flex items-center justify-center">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="card p-5 text-center py-10">
              <Calendar className="w-8 h-8 text-slate-200 mx-auto mb-2" />
              <p className="text-sm text-slate-400">Click any date to view or log appointments</p>
            </div>
          )}

          {/* Recent logs */}
          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 text-sm mb-3">Recent Appointments</h3>
            {medicalLogs.slice(0, 4).length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No appointments logged yet.</p>
            ) : (
              <div className="space-y-2.5">
                {medicalLogs.slice(0, 4).map(log => (
                  <div key={log.id} className="flex items-center gap-2.5 cursor-pointer" onClick={() => setViewLog(log)}>
                    <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-slate-700 truncate">{log.doctorName}</p>
                      <p className="text-xs text-slate-400">{new Date(log.date + 'T00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add appointment modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Log Appointment — ${selectedDate ? new Date(selectedDate + 'T00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''}`}
        size="md"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setModalOpen(false)} className="btn-secondary text-sm py-2.5 px-5">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary text-sm py-2.5 px-5 flex items-center gap-1.5 disabled:opacity-60">
              {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
              Save Appointment
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="label">Hospital Name *</label>
            <div className="relative">
              <Hospital className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input type="text" placeholder="City General Hospital" value={form.hospitalName} onChange={e => setForm(f => ({ ...f, hospitalName: e.target.value }))} className="input pl-10" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Doctor Name *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="Dr. First Last" value={form.doctorName} onChange={e => setForm(f => ({ ...f, doctorName: e.target.value }))} className="input pl-10" />
              </div>
            </div>
            <div>
              <label className="label">Specialization</label>
              <select value={form.specialization} onChange={e => setForm(f => ({ ...f, specialization: e.target.value }))} className="input">
                <option value="">Select...</option>
                {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Phone</label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="tel" placeholder="+1-555-0000" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} className="input pl-10" />
              </div>
            </div>
            <div>
              <label className="label">Appointment Time</label>
              <div className="relative">
                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input type="text" placeholder="10:00 AM" value={form.appointmentTime} onChange={e => setForm(f => ({ ...f, appointmentTime: e.target.value }))} className="input pl-10" />
              </div>
            </div>
          </div>
          <div>
            <label className="label">Notes</label>
            <textarea
              placeholder="Visit notes, follow-up instructions..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              className="input resize-none"
              rows={3}
            />
          </div>
          <div>
            <label className="label">Upload Reports (optional)</label>
            <label className="flex items-center gap-3 p-3 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-primary-300 transition-colors">
              <input type="file" accept="image/*,.pdf" multiple className="hidden" onChange={e => {
                const files = Array.from(e.target.files).map(f => f.name)
                setForm(ff => ({ ...ff, reports: [...ff.reports, ...files] }))
              }} />
              <FileText className="w-4 h-4 text-slate-400" />
              <span className="text-sm text-slate-500">Click to attach reports or lab results</span>
            </label>
            {form.reports.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.reports.map((r, i) => (
                  <span key={i} className="tag">{r}<button onClick={() => setForm(f => ({ ...f, reports: f.reports.filter((_, j) => j !== i) }))}><X className="w-3 h-3 ml-1" /></button></span>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>

      {/* View log modal */}
      {viewLog && (
        <Modal isOpen={!!viewLog} onClose={() => setViewLog(null)} title="Appointment Details" size="sm">
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-primary-50 rounded-xl">
              <div className="w-12 h-12 bg-primary-700 rounded-full flex items-center justify-center text-white font-bold">
                {viewLog.doctorName[0]}
              </div>
              <div>
                <p className="font-semibold text-slate-800">{viewLog.doctorName}</p>
                <p className="text-sm text-slate-500">{viewLog.specialization}</p>
              </div>
            </div>
            {[
              { label: 'Hospital', val: viewLog.hospitalName, icon: Hospital },
              { label: 'Date', val: new Date(viewLog.date + 'T00:00').toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), icon: Calendar },
              { label: 'Time', val: viewLog.appointmentTime, icon: Clock },
              { label: 'Phone', val: viewLog.phone, icon: Phone },
            ].filter(r => r.val).map((row, i) => (
              <div key={i} className="flex items-start gap-3">
                <row.icon className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400">{row.label}</p>
                  <p className="text-sm text-slate-700 font-medium">{row.val}</p>
                </div>
              </div>
            ))}
            {viewLog.notes && (
              <div>
                <p className="text-xs text-slate-400 mb-1">Notes</p>
                <p className="text-sm text-slate-600 bg-slate-50 rounded-xl p-3 leading-relaxed">{viewLog.notes}</p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
