import React, { useState, useEffect, useRef } from 'react'
import { AlertTriangle, X, CheckCircle, Phone } from 'lucide-react'
import { useApp } from '../context/AppContext'

export default function SOSWidget() {
  const { profile, addToast } = useApp()
  const [step, setStep] = useState(0) // 0=idle, 1=confirm, 2=countdown, 3=triggered
  const [countdown, setCountdown] = useState(3)
  const intervalRef = useRef(null)
  const audioRef = useRef(null)

  const clearCountdown = () => {
    if (intervalRef.current) clearInterval(intervalRef.current)
  }

  const handleSOS = () => setStep(1)

  const handleConfirm = () => {
    setStep(2)
    setCountdown(3)
    intervalRef.current = setInterval(() => {
      setCountdown(c => {
        if (c <= 1) {
          clearCountdown()
          triggerEmergency()
          return 0
        }
        return c - 1
      })
    }, 1000)
  }

  const triggerEmergency = () => {
    setStep(3)
    // Play alert sound via AudioContext
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)()
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.connect(gain)
      gain.connect(ctx.destination)
      oscillator.type = 'square'
      oscillator.frequency.setValueAtTime(880, ctx.currentTime)
      oscillator.frequency.setValueAtTime(440, ctx.currentTime + 0.3)
      oscillator.frequency.setValueAtTime(880, ctx.currentTime + 0.6)
      gain.gain.setValueAtTime(0.3, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2)
      oscillator.start(ctx.currentTime)
      oscillator.stop(ctx.currentTime + 1.2)
    } catch {}

    addToast(
      `🚨 Emergency alert sent to ${profile?.emergencyContacts?.length || 2} contacts.`,
      'error',
      8000
    )
    if (profile?.emergencyContacts?.length) {
      profile.emergencyContacts.forEach(email => {
        console.log(`[SIMULATED EMAIL] To: ${email} — Subject: URGENT: Emergency Alert from MediCompanion — Body: ${profile.name || 'Your contact'} has triggered an emergency alert.`)
      })
    }
    setTimeout(() => setStep(0), 6000)
  }

  const handleCancel = () => {
    clearCountdown()
    setStep(0)
    setCountdown(3)
  }

  useEffect(() => () => clearCountdown(), [])

  return (
    <>
      {/* Floating SOS button */}
      {step === 0 && (
        <button
          onClick={handleSOS}
          className="fixed bottom-6 right-6 z-40 w-14 h-14 bg-danger text-white rounded-full shadow-sos flex items-center justify-center font-bold text-sm transition-transform hover:scale-105 active:scale-95"
          title="Emergency SOS"
        >
          <span className="sos-ring" />
          <span className="sos-ring sos-ring-2" />
          <span className="relative z-10 font-black tracking-tight text-base">SOS</span>
        </button>
      )}

      {/* Step 1: Confirmation modal */}
      {step === 1 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60" onClick={handleCancel} />
          <div className="relative bg-white rounded-2xl p-6 shadow-2xl max-w-sm w-full text-center animate-fade-in">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertTriangle className="w-8 h-8 text-danger" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Is this an emergency?</h2>
            <p className="text-slate-500 text-sm mb-6 leading-relaxed">
              This will alert your emergency contacts and simulate ambulance dispatch. Only proceed if this is a real emergency.
            </p>
            <div className="flex gap-3">
              <button onClick={handleCancel} className="btn-secondary flex-1 py-2.5 text-sm">
                Cancel
              </button>
              <button onClick={handleConfirm} className="btn-danger flex-1 py-2.5 text-sm">
                Yes, Emergency
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Countdown */}
      {step === 2 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-danger/10">
          <div className="bg-white rounded-2xl p-8 shadow-2xl max-w-sm w-full text-center animate-fade-in">
            <div className="text-7xl font-black text-danger mb-4 animate-pulse">{countdown}</div>
            <p className="text-slate-600 font-medium mb-2">Sending emergency alert in...</p>
            <p className="text-xs text-slate-400 mb-6">Alert will auto-dispatch when timer reaches zero</p>
            <button onClick={handleCancel} className="btn-secondary w-full text-sm">
              <X className="w-4 h-4 inline mr-1.5" /> Cancel Emergency
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Triggered */}
      {step === 3 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-danger/20" />
          <div className="relative bg-white rounded-2xl p-8 shadow-2xl max-w-sm w-full text-center animate-fade-in border-2 border-danger">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Alert Dispatched</h2>
            <p className="text-slate-500 text-sm mb-4 leading-relaxed">
              Emergency alerts sent to <strong>{profile?.emergencyContacts?.length || 2} contacts</strong>. Help is on the way.
            </p>
            <div className="bg-slate-50 rounded-xl p-3 mb-4 text-left">
              {(profile?.emergencyContacts || ['Contact 1', 'Contact 2']).map((c, i) => (
                <div key={i} className="flex items-center gap-2 text-sm text-slate-600 py-1">
                  <Phone className="w-3.5 h-3.5 text-emerald-500" />
                  <span>{c}</span>
                  <span className="ml-auto text-xs text-emerald-600 font-medium">Notified</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400">This screen will close automatically.</p>
          </div>
        </div>
      )}
    </>
  )
}
