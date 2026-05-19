import React, { useState, useRef, useCallback } from 'react'
import {
  Pill, Plus, Upload, Star, StarOff, Trash2, Clock, Calendar,
  ChevronDown, ChevronUp, X, Check, FileImage, Edit2, AlertCircle
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import Modal from '../components/Modal'

const PERIODS = ['Morning', 'Afternoon', 'Evening', 'Night']
const PERIOD_TIMES = { Morning: '08:00', Afternoon: '13:00', Evening: '18:00', Night: '21:00' }

function genId(prefix = 'id') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}

function MedicationRow({ med, onUpdate, onRemove }) {
  return (
    <div className="grid grid-cols-12 gap-2 items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
      <div className="col-span-4">
        <input
          type="text"
          placeholder="Med name"
          value={med.name}
          onChange={e => onUpdate('name', e.target.value)}
          className="input text-sm py-2"
        />
      </div>
      <div className="col-span-2">
        <input
          type="text"
          placeholder="Dose"
          value={med.dosage}
          onChange={e => onUpdate('dosage', e.target.value)}
          className="input text-sm py-2"
        />
      </div>
      <div className="col-span-2">
        <input
          type="time"
          value={med.time}
          onChange={e => onUpdate('time', e.target.value)}
          className="input text-sm py-2"
        />
      </div>
      <div className="col-span-3">
        <select
          value={med.period}
          onChange={e => {
            onUpdate('period', e.target.value)
            onUpdate('time', PERIOD_TIMES[e.target.value] || med.time)
          }}
          className="input text-sm py-2"
        >
          {PERIODS.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>
      <div className="col-span-1 flex justify-center">
        <button onClick={onRemove} className="w-7 h-7 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg flex items-center justify-center transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

function PrescriptionCard({ rx, onToggleActive, onDelete, onEdit }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className={`card overflow-hidden transition-all duration-200 ${rx.isActive ? 'ring-2 ring-primary-200' : ''}`}>
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${rx.isActive ? 'bg-primary-700' : 'bg-slate-100'}`}>
              {rx.imageUrl ? (
                <FileImage className={`w-5 h-5 ${rx.isActive ? 'text-white' : 'text-slate-400'}`} />
              ) : (
                <Pill className={`w-5 h-5 ${rx.isActive ? 'text-white' : 'text-slate-400'}`} />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-semibold text-slate-800 text-sm truncate">{rx.name}</h3>
                {rx.isActive && (
                  <span className="badge bg-primary-50 text-primary-700 border border-primary-100">Active</span>
                )}
              </div>
              <div className="flex items-center gap-3 mt-1 text-xs text-slate-400 flex-wrap">
                <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {rx.startDate}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {rx.durationDays} days</span>
                <span>{rx.medications.length} medication{rx.medications.length !== 1 ? 's' : ''}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => onToggleActive(rx.id)}
              title={rx.isActive ? 'Deactivate' : 'Set as Active'}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${rx.isActive ? 'text-amber-500 bg-amber-50 hover:bg-amber-100' : 'text-slate-400 hover:text-amber-500 hover:bg-amber-50'}`}
            >
              {rx.isActive ? <Star className="w-4 h-4" fill="currentColor" /> : <StarOff className="w-4 h-4" />}
            </button>
            <button onClick={() => onEdit(rx)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-primary-600 hover:bg-primary-50 transition-colors">
              <Edit2 className="w-4 h-4" />
            </button>
            <button onClick={() => onDelete(rx.id)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
            <button onClick={() => setExpanded(v => !v)} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:bg-slate-50 transition-colors">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Image preview */}
        {rx.imageUrl && (
          <div className="mt-3 rounded-xl overflow-hidden border border-slate-100">
            <img src={rx.imageUrl} alt="Prescription" className="w-full h-36 object-cover" />
          </div>
        )}
      </div>

      {/* Expanded meds */}
      {expanded && (
        <div className="border-t border-slate-100 px-5 pb-4 pt-3">
          <p className="text-xs font-medium text-slate-500 mb-3 uppercase tracking-wide">Medication Schedule</p>
          {rx.medications.length === 0 ? (
            <p className="text-sm text-slate-400">No medications added.</p>
          ) : (
            <div className="space-y-2">
              {rx.medications.map(med => (
                <div key={med.id} className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-primary-400 rounded-full flex-shrink-0" />
                    <span className="font-medium text-slate-700 text-sm">{med.name}</span>
                    <span className="text-slate-400 text-xs">{med.dosage}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-medium text-slate-600">{med.time}</span>
                    <span className="text-xs text-slate-400 ml-1.5">{med.period}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function Prescriptions() {
  const { prescriptions, savePrescription, deletePrescription, toggleActivePrescription, addToast } = useApp()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const fileRef = useRef(null)

  const emptyForm = {
    name: '',
    imageUrl: null,
    isActive: false,
    medications: [{ id: genId('m'), name: '', dosage: '', time: '08:00', period: 'Morning' }],
    durationDays: 30,
    startDate: new Date().toISOString().slice(0, 10),
  }
  const [form, setForm] = useState(emptyForm)

  const openAdd = () => { setEditing(null); setForm(emptyForm); setModalOpen(true) }
  const openEdit = (rx) => { setEditing(rx); setForm({ ...rx }); setModalOpen(true) }
  const closeModal = () => { setModalOpen(false); setEditing(null) }

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = e => setForm(f => ({ ...f, imageUrl: e.target.result }))
    reader.readAsDataURL(file)
  }, [])

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const addMed = () => setForm(f => ({
    ...f,
    medications: [...f.medications, { id: genId('m'), name: '', dosage: '', time: '08:00', period: 'Morning' }]
  }))

  const updateMed = (idx, key, val) => setForm(f => ({
    ...f,
    medications: f.medications.map((m, i) => i === idx ? { ...m, [key]: val } : m)
  }))

  const removeMed = (idx) => setForm(f => ({
    ...f,
    medications: f.medications.filter((_, i) => i !== idx)
  }))

  const handleSave = () => {
    if (!form.name.trim()) { addToast('Please enter a prescription name.', 'warning'); return }
    if (form.medications.some(m => !m.name.trim())) { addToast('Please fill in all medication names.', 'warning'); return }
    const rx = {
      ...form,
      id: editing?.id || genId('rx'),
      createdAt: editing?.createdAt || new Date().toISOString(),
    }
    savePrescription(rx)
    addToast(editing ? 'Prescription updated.' : 'Prescription added!', 'success')
    closeModal()
  }

  const handleDelete = (id) => {
    if (!confirm('Remove this prescription?')) return
    deletePrescription(id)
    addToast('Prescription removed.', 'info')
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto page-enter">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Prescriptions Hub</h1>
          <p className="text-slate-500 text-sm mt-1">
            {prescriptions.length} prescription{prescriptions.length !== 1 ? 's' : ''} · {prescriptions.filter(p => p.isActive).length} active
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary text-sm py-2.5 flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Prescription
        </button>
      </div>

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onClick={() => { fileRef.current?.click(); openAdd() }}
        className={`border-2 border-dashed rounded-2xl p-8 text-center mb-8 cursor-pointer transition-all duration-200 ${dragOver ? 'border-primary-400 bg-primary-50' : 'border-slate-200 hover:border-primary-300 hover:bg-slate-50'}`}
      >
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
        <Upload className={`w-8 h-8 mx-auto mb-2 ${dragOver ? 'text-primary-500' : 'text-slate-300'}`} />
        <p className="font-medium text-slate-600 text-sm">Drop a prescription image here, or click to upload</p>
        <p className="text-xs text-slate-400 mt-1">Supports JPG, PNG · Max 10MB</p>
      </div>

      {/* Active banner */}
      {prescriptions.filter(p => p.isActive).length > 0 && (
        <div className="bg-primary-50 border border-primary-100 rounded-2xl p-4 mb-6 flex items-center gap-3">
          <Star className="w-5 h-5 text-primary-700" fill="currentColor" />
          <div>
            <p className="font-semibold text-primary-800 text-sm">
              {prescriptions.filter(p => p.isActive).length} active prescription{prescriptions.filter(p => p.isActive).length !== 1 ? 's' : ''}
            </p>
            <p className="text-primary-600 text-xs mt-0.5">
              {prescriptions.filter(p => p.isActive).reduce((acc, p) => acc + p.medications.length, 0)} medications scheduled daily
            </p>
          </div>
        </div>
      )}

      {/* Grid */}
      {prescriptions.length === 0 ? (
        <div className="text-center py-16">
          <Pill className="w-12 h-12 text-slate-200 mx-auto mb-3" />
          <p className="font-medium text-slate-500">No prescriptions yet</p>
          <p className="text-sm text-slate-400 mt-1 mb-4">Upload your first prescription to build your medication schedule</p>
          <button onClick={openAdd} className="btn-primary text-sm py-2.5 px-5">
            <Plus className="w-4 h-4 inline mr-1.5" /> Add Your First Prescription
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {prescriptions.map(rx => (
            <PrescriptionCard
              key={rx.id}
              rx={rx}
              onToggleActive={toggleActivePrescription}
              onDelete={handleDelete}
              onEdit={openEdit}
            />
          ))}
        </div>
      )}

      {/* Add/Edit modal */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editing ? 'Edit Prescription' : 'Add Prescription'}
        size="lg"
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={closeModal} className="btn-secondary text-sm py-2.5 px-5">Cancel</button>
            <button onClick={handleSave} className="btn-primary text-sm py-2.5 px-5 flex items-center gap-1.5">
              <Check className="w-4 h-4" /> {editing ? 'Update' : 'Save Prescription'}
            </button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Image upload */}
          <div>
            <label className="label">Prescription Image (optional)</label>
            {form.imageUrl ? (
              <div className="relative rounded-xl overflow-hidden">
                <img src={form.imageUrl} alt="Preview" className="w-full h-40 object-cover" />
                <button
                  onClick={() => setForm(f => ({ ...f, imageUrl: null }))}
                  className="absolute top-2 right-2 w-7 h-7 bg-white/90 rounded-full flex items-center justify-center shadow-sm"
                >
                  <X className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>
            ) : (
              <label className="flex items-center gap-3 p-4 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:border-primary-300 hover:bg-slate-50 transition-colors">
                <input type="file" accept="image/*" className="hidden" onChange={e => handleFile(e.target.files[0])} />
                <FileImage className="w-5 h-5 text-slate-400" />
                <span className="text-sm text-slate-500">Click to upload prescription photo</span>
              </label>
            )}
          </div>

          {/* Name */}
          <div>
            <label className="label">Prescription Name *</label>
            <input
              type="text"
              placeholder="e.g. May 2026 Prescription"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="input"
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
                className="input"
              />
            </div>
            <div>
              <label className="label">Duration (days)</label>
              <input
                type="number"
                min="1"
                value={form.durationDays}
                onChange={e => setForm(f => ({ ...f, durationDays: parseInt(e.target.value) || 1 }))}
                className="input"
              />
            </div>
          </div>

          {/* Active toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <div
              onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))}
              className={`relative w-10 h-5.5 rounded-full transition-colors duration-200 ${form.isActive ? 'bg-primary-700' : 'bg-slate-200'}`}
              style={{ height: '22px' }}
            >
              <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform duration-200 ${form.isActive ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
            <span className="text-sm font-medium text-slate-700">Mark as Active Prescription</span>
          </label>

          {/* Medications */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="label mb-0">Medications</label>
              <button onClick={addMed} className="text-xs text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add Medication
              </button>
            </div>

            <div className="text-xs text-slate-400 grid grid-cols-12 gap-2 px-3 mb-1">
              <span className="col-span-4">Name</span>
              <span className="col-span-2">Dosage</span>
              <span className="col-span-2">Time</span>
              <span className="col-span-3">Period</span>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {form.medications.map((med, i) => (
                <MedicationRow
                  key={med.id}
                  med={med}
                  onUpdate={(key, val) => updateMed(i, key, val)}
                  onRemove={() => removeMed(i)}
                />
              ))}
            </div>

            {form.medications.length === 0 && (
              <div className="text-center py-4 border-2 border-dashed border-slate-100 rounded-xl">
                <p className="text-sm text-slate-400">No medications added. Click "Add Medication" above.</p>
              </div>
            )}
          </div>

          <div className="flex items-start gap-2 bg-amber-50 rounded-xl p-3 border border-amber-100">
            <AlertCircle className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
            <p className="text-xs text-amber-700">Medication reminders will be triggered based on the times you set, while the app is open.</p>
          </div>
        </div>
      </Modal>
    </div>
  )
}
