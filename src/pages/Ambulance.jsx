import React, { useState, useEffect, useRef } from 'react'
import {
  Ambulance, MapPin, Navigation, Phone, Check,
  ChevronRight, Loader, AlertTriangle, Clock, Building2 as Hospital
} from 'lucide-react'
import { useApp } from '../context/AppContext'
import { MOCK_HOSPITALS } from '../utils/mockResponses'

const STEPS = ['Location', 'Hospital', 'Dispatch']

export default function AmbulancePage() {
  const { medicalLogs, profile, addToast } = useApp()
  const [step, setStep] = useState(0)
  const [location, setLocation] = useState('')
  const [locating, setLocating] = useState(false)
  const [selectedHospital, setSelectedHospital] = useState(null)
  const [dispatching, setDispatching] = useState(false)
  const [dispatched, setDispatched] = useState(false)
  const [ambulancePos, setAmbulancePos] = useState(5)
  const [eta, setEta] = useState(0)
  const animRef = useRef(null)

  // Build hospital list: from logs + mock
  const logHospitals = [...new Set(medicalLogs.map(l => l.hospitalName))].map((name, i) => ({
    id: `log-h-${i}`,
    name,
    distance: `${(1 + i * 0.8).toFixed(1)} km`,
    address: 'From your appointment history',
    eta: `${4 + i * 3} min`,
    fromLogs: true,
  }))

  const allHospitals = [
    ...logHospitals,
    ...MOCK_HOSPITALS.filter(h => !logHospitals.find(l => l.name === h.name)),
  ]

  const detectLocation = () => {
    setLocating(true)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`)
          setLocating(false)
          addToast('Location detected.', 'success')
        },
        () => {
          setLocation('Location unavailable — please enter manually')
          setLocating(false)
          addToast('Could not detect location. Enter manually.', 'warning')
        }
      )
    } else {
      setTimeout(() => {
        setLocation('123 Main Street, Your City')
        setLocating(false)
      }, 1200)
    }
  }

  const handleDispatch = async () => {
    setDispatching(true)
    await new Promise(r => setTimeout(r, 1800))
    setDispatching(false)
    setDispatched(true)
    setStep(2)
    setEta(parseInt(selectedHospital.eta) || 8)
    setAmbulancePos(5)
    startAnimation()
    addToast('🚑 Ambulance dispatched! ETA: ' + selectedHospital.eta, 'success', 6000)
  }

  const startAnimation = () => {
    clearInterval(animRef.current)
    let pos = 5
    animRef.current = setInterval(() => {
      pos += 1.5
      if (pos >= 78) {
        pos = 78
        clearInterval(animRef.current)
        addToast('🚑 Ambulance has arrived at your location!', 'success', 5000)
      }
      setAmbulancePos(pos)
    }, 300)
  }

  useEffect(() => () => clearInterval(animRef.current), [])

  const reset = () => {
    clearInterval(animRef.current)
    setStep(0)
    setLocation('')
    setSelectedHospital(null)
    setDispatched(false)
    setAmbulancePos(5)
  }

  return (
    <div className="p-6 lg:p-8 max-w-4xl mx-auto page-enter">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Ambulance Dispatch</h1>
        <p className="text-slate-500 text-sm mt-1">Simulate emergency ambulance dispatch with live tracking</p>
      </div>

      {/* Emergency banner */}
      <div className="bg-red-50 border border-red-100 rounded-2xl p-4 mb-8 flex items-center gap-3">
        <AlertTriangle className="w-5 h-5 text-danger flex-shrink-0" />
        <div>
          <p className="font-semibold text-red-700 text-sm">Real Emergency?</p>
          <p className="text-red-600 text-xs mt-0.5">Call <strong>911</strong> (or your local emergency number) immediately. This feature is for simulation only.</p>
        </div>
        <a href="tel:911" className="ml-auto flex-shrink-0 bg-danger text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 hover:bg-red-700 transition-colors">
          <Phone className="w-3.5 h-3.5" /> Call 911
        </a>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <React.Fragment key={i}>
            <div className="flex items-center gap-2">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i < step ? 'bg-emerald-500 text-white' :
                i === step ? 'bg-primary-700 text-white' :
                'bg-slate-200 text-slate-400'
              }`}>
                {i < step ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`text-sm font-medium hidden sm:block ${i === step ? 'text-slate-800' : 'text-slate-400'}`}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step 0: Location */}
      {step === 0 && (
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
              <MapPin className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">Your Current Location</h2>
              <p className="text-sm text-slate-500">We need your location to dispatch the nearest ambulance.</p>
            </div>
          </div>

          <button
            onClick={detectLocation}
            disabled={locating}
            className="w-full flex items-center justify-center gap-2 py-3 bg-primary-50 border border-primary-100 text-primary-700 rounded-xl font-medium text-sm hover:bg-primary-100 transition-colors mb-4 disabled:opacity-60"
          >
            {locating ? (
              <><Loader className="w-4 h-4 animate-spin" /> Detecting location...</>
            ) : (
              <><Navigation className="w-4 h-4" /> Auto-detect my location</>
            )}
          </button>

          <div className="relative flex items-center my-3">
            <div className="flex-1 h-px bg-slate-100" />
            <span className="px-3 text-xs text-slate-400">or enter manually</span>
            <div className="flex-1 h-px bg-slate-100" />
          </div>

          <input
            type="text"
            placeholder="e.g. Room 4B, 3rd Floor, City Hospital"
            value={location}
            onChange={e => setLocation(e.target.value)}
            className="input mb-4"
          />

          <button
            onClick={() => { if (!location.trim()) { addToast('Please enter or detect your location.', 'warning'); return }; setStep(1) }}
            disabled={!location.trim()}
            className="btn-primary w-full py-3 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            Continue to Hospital Selection <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Step 1: Hospital selection */}
      {step === 1 && (
        <div className="card p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
              <Hospital className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <h2 className="font-semibold text-slate-800">Select Destination Hospital</h2>
              <p className="text-sm text-slate-500">Choose the hospital you want the ambulance to dispatch from.</p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-xl p-3 mb-5 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-primary-600 flex-shrink-0" />
            <span className="text-sm text-slate-600 truncate">Your location: <strong>{location}</strong></span>
          </div>

          <div className="space-y-3 mb-6">
            {allHospitals.map(h => (
              <div
                key={h.id}
                onClick={() => setSelectedHospital(h)}
                className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all duration-150 ${
                  selectedHospital?.id === h.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-slate-100 hover:border-slate-200 bg-white'
                }`}
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  selectedHospital?.id === h.id ? 'bg-primary-700' : 'bg-slate-100'
                }`}>
                  <Hospital className={`w-5 h-5 ${selectedHospital?.id === h.id ? 'text-white' : 'text-slate-400'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-slate-800 text-sm">{h.name}</p>
                    {h.fromLogs && <span className="badge bg-teal-50 text-teal-600 border border-teal-100">Your hospital</span>}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{h.address}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-slate-700">{h.distance}</p>
                  <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 justify-end mt-0.5">
                    <Clock className="w-3 h-3" />{h.eta}
                  </p>
                </div>
                {selectedHospital?.id === h.id && (
                  <div className="w-5 h-5 bg-primary-700 rounded-full flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button onClick={() => setStep(0)} className="btn-secondary flex-shrink-0 py-3 px-5 text-sm">Back</button>
            <button
              onClick={handleDispatch}
              disabled={!selectedHospital || dispatching}
              className="btn-danger flex-1 py-3 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {dispatching ? (
                <><Loader className="w-4 h-4 animate-spin" /> Dispatching...</>
              ) : (
                <><Ambulance className="w-4 h-4" /> Dispatch Ambulance</>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Live tracking */}
      {step === 2 && (
        <div className="space-y-5">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="font-semibold text-slate-800">Ambulance Dispatched</h2>
                <p className="text-sm text-emerald-600 font-medium flex items-center gap-1.5 mt-1">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse inline-block" />
                  En route to your location
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400">ETA</p>
                <p className="text-xl font-black text-slate-900">{selectedHospital?.eta}</p>
              </div>
            </div>

            {/* Track */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-100 border border-slate-200" style={{ height: 120 }}>
              {/* Road */}
              <div className="absolute bottom-8 left-0 right-0 h-10 bg-slate-300" />
              <div className="absolute bottom-10 left-0 right-0 h-1 bg-slate-400/30" style={{
                backgroundImage: 'repeating-linear-gradient(90deg, #94A3B8 0, #94A3B8 20px, transparent 20px, transparent 40px)',
              }} />

              {/* Destination marker */}
              <div className="absolute bottom-8 right-8 flex flex-col items-center">
                <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center shadow-lg z-10 relative">
                  <MapPin className="w-4 h-4 text-white" />
                </div>
                <div className="w-0 h-0 border-l-4 border-r-4 border-t-8 border-transparent border-t-red-500" />
                <p className="text-xs text-slate-600 font-medium mt-1 whitespace-nowrap">Your Location</p>
              </div>

              {/* Ambulance */}
              <div
                className="absolute bottom-9 transition-all"
                style={{ left: `${ambulancePos}%`, transition: 'left 0.3s ease-out' }}
              >
                <div className="relative">
                  <div className="w-10 h-6 bg-white border-2 border-red-400 rounded-md flex items-center justify-center shadow-md">
                    <span className="text-sm">🚑</span>
                  </div>
                  {ambulancePos < 78 && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
                  )}
                </div>
              </div>

              {/* Hospital marker */}
              <div className="absolute bottom-8 left-6 flex flex-col items-center">
                <div className="w-8 h-8 bg-primary-700 rounded-full flex items-center justify-center shadow-lg">
                  <Hospital className="w-4 h-4 text-white" />
                </div>
                <p className="text-xs text-slate-600 font-medium mt-1 whitespace-nowrap">
                  {selectedHospital?.name?.split(' ').slice(0, 2).join(' ')}
                </p>
              </div>

              {/* Progress bar */}
              <div className="absolute top-3 left-4 right-4">
                <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                    style={{ width: `${((ambulancePos - 5) / 73) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between mt-1">
                  <p className="text-xs text-slate-500">{selectedHospital?.name}</p>
                  <p className="text-xs text-slate-500">You</p>
                </div>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="card p-5">
            <h3 className="font-semibold text-slate-800 text-sm mb-4">Dispatch Details</h3>
            <div className="space-y-3">
              {[
                { label: 'Dispatched from', value: selectedHospital?.name, icon: Hospital },
                { label: 'Your location', value: location, icon: MapPin },
                { label: 'Estimated arrival', value: selectedHospital?.eta, icon: Clock },
              ].map((row, i) => (
                <div key={i} className="flex items-start gap-3">
                  <row.icon className="w-4 h-4 text-slate-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">{row.label}</p>
                    <p className="text-sm font-medium text-slate-700">{row.value}</p>
                  </div>
                </div>
              ))}
              {profile?.emergencyContacts?.length > 0 && (
                <div className="flex items-start gap-3">
                  <Check className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-xs text-slate-400">Emergency contacts</p>
                    <p className="text-sm font-medium text-emerald-600">
                      {profile.emergencyContacts.length} contact{profile.emergencyContacts.length !== 1 ? 's' : ''} notified
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button onClick={reset} className="btn-secondary w-full text-sm py-3">
            Reset Simulation
          </button>
        </div>
      )}
    </div>
  )
}
