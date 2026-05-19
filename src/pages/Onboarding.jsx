import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, User, Activity, Phone, Plus, X, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { getAuth } from '../utils/storage'

const STEPS = ['Your Profile', 'Your Conditions', 'Emergency Contacts']
const CONDITIONS = ['Hypertension', 'Type 2 Diabetes', 'Heart Disease', 'Asthma', 'Arthritis', 'Thyroid Disorder', 'Kidney Disease', 'COPD', 'Depression', 'Anxiety']

export default function Onboarding() {
  const { completeOnboarding, addToast } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)

  const authData = getAuth()
  const [profile, setProfile] = useState({
    name: authData?.username || '',
    age: '',
    gender: '',
    diseases: [],
    customDisease: '',
    emergencyContacts: ['', '', ''],
  })

  const update = (key, val) => setProfile(p => ({ ...p, [key]: val }))

  const toggleCondition = (c) => {
    setProfile(p => ({
      ...p,
      diseases: p.diseases.includes(c) ? p.diseases.filter(d => d !== c) : [...p.diseases, c],
    }))
  }

  const addCustomCondition = () => {
    if (!profile.customDisease.trim()) return
    const c = profile.customDisease.trim()
    if (!profile.diseases.includes(c)) {
      update('diseases', [...profile.diseases, c])
    }
    update('customDisease', '')
  }

  const nextStep = () => {
    if (step === 0) {
      if (!profile.name || !profile.age || !profile.gender) {
        addToast('Please fill in all profile fields.', 'warning')
        return
      }
    }
    if (step === 1) {
      if (profile.diseases.length === 0) {
        addToast('Please select at least one condition, or add "None".', 'warning')
        return
      }
    }
    setStep(s => s + 1)
  }

  const handleFinish = async () => {
    const contacts = profile.emergencyContacts.filter(c => c.trim())
    if (contacts.length < 1) {
      addToast('Please add at least one emergency contact.', 'warning')
      return
    }
    setSaving(true)
    await new Promise(r => setTimeout(r, 1200))
    const auth = getAuth()
    completeOnboarding({
      name: profile.name,
      email: auth?.email || '',
      age: parseInt(profile.age),
      gender: profile.gender,
      diseases: profile.diseases,
      emergencyContacts: contacts,
    })
    addToast('Profile saved! Welcome to MediCompanion.', 'success')
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary-700 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Heart className="w-7 h-7 text-white" fill="white" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Set up your health profile</h1>
          <p className="text-slate-500 text-sm mt-1.5">This helps us personalize your experience and keep you safe.</p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <React.Fragment key={i}>
              <div className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                  i < step ? 'bg-emerald-500 text-white' :
                  i === step ? 'bg-primary-700 text-white' :
                  'bg-slate-200 text-slate-400'
                }`}>
                  {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:block transition-colors ${i === step ? 'text-slate-800' : 'text-slate-400'}`}>
                  {s}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex-1 h-px bg-slate-200 relative">
                  <div
                    className="absolute inset-y-0 left-0 bg-emerald-400 transition-all duration-500"
                    style={{ width: i < step ? '100%' : '0%' }}
                  />
                </div>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="card p-8 page-enter">
          {/* Step 0: Profile */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-800 mb-1">Tell us about yourself</h2>
                <p className="text-sm text-slate-500">Basic info to personalize your dashboard.</p>
              </div>
              <div>
                <label className="label">Full name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={profile.name}
                    onChange={e => update('name', e.target.value)}
                    className="input pl-10"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Age</label>
                  <input
                    type="number"
                    placeholder="e.g. 45"
                    min="1" max="120"
                    value={profile.age}
                    onChange={e => update('age', e.target.value)}
                    className="input"
                  />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select
                    value={profile.gender}
                    onChange={e => update('gender', e.target.value)}
                    className="input"
                  >
                    <option value="">Select...</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Conditions */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-800 mb-1">Pre-existing conditions</h2>
                <p className="text-sm text-slate-500">Select all that apply. This helps us flag relevant information.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {CONDITIONS.map(c => (
                  <button
                    key={c}
                    onClick={() => toggleCondition(c)}
                    className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all duration-150 ${
                      profile.diseases.includes(c)
                        ? 'bg-primary-700 text-white border-primary-700'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-primary-300'
                    }`}
                  >
                    {c}
                  </button>
                ))}
                <button
                  onClick={() => toggleCondition('None / Healthy')}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border transition-all duration-150 ${
                    profile.diseases.includes('None / Healthy')
                      ? 'bg-emerald-600 text-white border-emerald-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  None / Healthy
                </button>
              </div>
              <div>
                <label className="label">Add a custom condition</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Celiac Disease"
                    value={profile.customDisease}
                    onChange={e => update('customDisease', e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && addCustomCondition()}
                    className="input flex-1"
                  />
                  <button onClick={addCustomCondition} className="btn-primary px-4 py-2.5 text-sm">
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {profile.diseases.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {profile.diseases.map(d => (
                    <span key={d} className="tag flex items-center gap-1.5 py-1.5">
                      {d}
                      <button onClick={() => toggleCondition(d)} className="text-primary-400 hover:text-primary-700">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Step 2: Emergency Contacts */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-800 mb-1">Emergency contacts</h2>
                <p className="text-sm text-slate-500">Add 2–3 email addresses to notify in an emergency.</p>
              </div>
              {profile.emergencyContacts.map((c, i) => (
                <div key={i}>
                  <label className="label">Contact {i + 1} {i === 0 ? '(required)' : '(optional)'}</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      placeholder={`contact${i + 1}@example.com`}
                      value={c}
                      onChange={e => {
                        const updated = [...profile.emergencyContacts]
                        updated[i] = e.target.value
                        update('emergencyContacts', updated)
                      }}
                      className="input pl-10"
                    />
                  </div>
                </div>
              ))}
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 text-sm text-amber-700">
                <Activity className="w-4 h-4 inline mr-1.5" />
                These contacts will receive an alert email if you trigger the SOS emergency button.
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-100">
            <button
              onClick={() => step > 0 ? setStep(s => s - 1) : null}
              disabled={step === 0}
              className="btn-secondary py-2.5 px-5 text-sm disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
            {step < STEPS.length - 1 ? (
              <button onClick={nextStep} className="btn-primary py-2.5 px-6 text-sm flex items-center gap-1.5">
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleFinish}
                disabled={saving}
                className="btn-primary py-2.5 px-6 text-sm flex items-center gap-1.5 disabled:opacity-60"
              >
                {saving ? (
                  <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</>
                ) : (
                  <><CheckCircle className="w-4 h-4" /> Finish Setup</>
                )}
              </button>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 mt-4">
          Step {step + 1} of {STEPS.length} · Data stored locally on your device
        </p>
      </div>
    </div>
  )
}
