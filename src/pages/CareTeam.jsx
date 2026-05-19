import React, { useState } from 'react'
import {
  Users, Phone, Mail, Calendar, ChevronRight, X,
  Stethoscope, MapPin, Clock, Activity
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'

const SPECIALIZATION_COLORS = {
  Cardiologist: 'bg-red-50 text-red-600 border-red-100',
  Endocrinologist: 'bg-purple-50 text-purple-600 border-purple-100',
  Neurologist: 'bg-blue-50 text-blue-600 border-blue-100',
  Orthopedic: 'bg-amber-50 text-amber-600 border-amber-100',
  'General Physician': 'bg-teal-50 text-teal-600 border-teal-100',
  default: 'bg-slate-50 text-slate-600 border-slate-100',
}

function getSpecColor(spec) {
  return SPECIALIZATION_COLORS[spec] || SPECIALIZATION_COLORS.default
}

function getInitials(name) {
  return name.split(' ').filter(Boolean).slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

const AVATAR_COLORS = [
  'bg-primary-700', 'bg-teal-600', 'bg-purple-600', 'bg-amber-600',
  'bg-emerald-600', 'bg-blue-600', 'bg-rose-600', 'bg-indigo-600',
]

export default function CareTeam() {
  const { getCareTeam } = useApp()
  const [selectedDoctor, setSelectedDoctor] = useState(null)
  const doctors = getCareTeam()

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto page-enter">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">My Care Team</h1>
        <p className="text-slate-500 text-sm mt-1">
          {doctors.length} doctor{doctors.length !== 1 ? 's' : ''} auto-extracted from your appointment history
        </p>
      </div>

      {doctors.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-slate-300" />
          </div>
          <h3 className="font-semibold text-slate-600 mb-2">No doctors yet</h3>
          <p className="text-slate-400 text-sm max-w-sm mx-auto">
            Log your appointments in the Calendar section and your doctors will automatically appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Summary stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Doctors', value: doctors.length },
              { label: 'Total Visits', value: doctors.reduce((a, d) => a + d.appointments.length, 0) },
              { label: 'Specializations', value: new Set(doctors.map(d => d.specialization)).size },
              { label: 'Hospitals', value: new Set(doctors.map(d => d.hospital)).size },
            ].map((s, i) => (
              <div key={i} className="card p-4 text-center">
                <div className="text-2xl font-black text-slate-900">{s.value}</div>
                <div className="text-xs text-slate-500 mt-0.5">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Doctor cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {doctors.map((doc, i) => (
              <div
                key={doc.name}
                onClick={() => setSelectedDoctor(doc)}
                className="card p-5 cursor-pointer hover:shadow-card-hover transition-all duration-200 hover:-translate-y-0.5 group"
              >
                {/* Avatar + Name */}
                <div className="flex items-center gap-3 mb-4">
                  <div className={`w-12 h-12 ${AVATAR_COLORS[i % AVATAR_COLORS.length]} rounded-full flex items-center justify-center text-white font-bold text-base flex-shrink-0`}>
                    {getInitials(doc.name)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-800 truncate">{doc.name}</h3>
                    <span className={`badge border mt-0.5 ${getSpecColor(doc.specialization)}`}>
                      {doc.specialization || 'General'}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{doc.hospital}</span>
                  </div>
                  {doc.phone && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{doc.phone}</span>
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <span className="text-xs text-slate-400">
                    {doc.appointments.length} visit{doc.appointments.length !== 1 ? 's' : ''}
                  </span>
                  <span className="text-xs text-primary-600 font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                    View history <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Doctor detail modal */}
      {selectedDoctor && (
        <Modal
          isOpen={!!selectedDoctor}
          onClose={() => setSelectedDoctor(null)}
          title="Doctor Profile"
          size="md"
        >
          <div className="space-y-5">
            {/* Profile header */}
            <div className="flex items-center gap-4 p-5 bg-slate-50 rounded-2xl">
              <div className={`w-16 h-16 ${AVATAR_COLORS[doctors.findIndex(d => d.name === selectedDoctor.name) % AVATAR_COLORS.length]} rounded-full flex items-center justify-center text-white font-bold text-xl flex-shrink-0`}>
                {getInitials(selectedDoctor.name)}
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-lg">{selectedDoctor.name}</h2>
                <span className={`badge border ${getSpecColor(selectedDoctor.specialization)}`}>
                  {selectedDoctor.specialization || 'Specialist'}
                </span>
                <p className="text-sm text-slate-500 mt-1.5">{selectedDoctor.hospital}</p>
              </div>
            </div>

            {/* Contact */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Contact Information</p>
              <div className="space-y-2.5">
                {selectedDoctor.phone && (
                  <a href={`tel:${selectedDoctor.phone}`} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-primary-50 transition-colors group">
                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-slate-200 group-hover:border-primary-200">
                      <Phone className="w-4 h-4 text-slate-500 group-hover:text-primary-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Phone</p>
                      <p className="text-sm font-medium text-slate-700">{selectedDoctor.phone}</p>
                    </div>
                  </a>
                )}
                {selectedDoctor.email && (
                  <a href={`mailto:${selectedDoctor.email}`} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl hover:bg-primary-50 transition-colors group">
                    <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-slate-200 group-hover:border-primary-200">
                      <Mail className="w-4 h-4 text-slate-500 group-hover:text-primary-600" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Email</p>
                      <p className="text-sm font-medium text-slate-700">{selectedDoctor.email}</p>
                    </div>
                  </a>
                )}
              </div>
            </div>

            {/* Appointment history */}
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
                Appointment History ({selectedDoctor.appointments.length})
              </p>
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {selectedDoctor.appointments
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((appt, i) => (
                  <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-3.5 h-3.5 text-primary-500" />
                        <span className="text-sm font-medium text-slate-700">
                          {new Date(appt.date + 'T00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                        </span>
                      </div>
                      {appt.time && (
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />{appt.time}
                        </span>
                      )}
                    </div>
                    {appt.notes && <p className="text-xs text-slate-500 leading-relaxed">{appt.notes}</p>}
                    <p className="text-xs text-slate-400 mt-1">{appt.hospital}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
