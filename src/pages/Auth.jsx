import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Heart, Eye, EyeOff, ArrowLeft, Lock, Mail, User, CheckCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { isOnboarded } from '../utils/storage'

export default function Auth() {
  const [params] = useSearchParams()
  const [tab, setTab] = useState(params.get('tab') === 'register' ? 'register' : 'login')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, addToast } = useApp()
  const navigate = useNavigate()

  const [form, setForm] = useState({ username: '', email: '', password: '', confirm: '' })

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (tab === 'register') {
      if (!form.username || !form.email || !form.password) { setError('Please fill in all fields.'); return }
      if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return }
      if (form.password !== form.confirm) { setError('Passwords do not match.'); return }
    } else {
      if (!form.username || !form.password) { setError('Please enter your credentials.'); return }
    }
    setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    login(form.username, form.email || '')
    addToast(`Welcome back, ${form.username}!`, 'success')
    if (isOnboarded()) {
      navigate('/dashboard')
    } else {
      navigate('/onboarding')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col w-1/2 bg-primary-700 text-white p-12 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none select-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 border border-white/10 rounded-full" />
          <div className="absolute top-1/3 left-1/3 w-40 h-40 border border-white/10 rounded-full" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 border border-white/10 rounded-full" />
        </div>

        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-primary-200 hover:text-white transition-colors text-sm w-fit mb-16"
        >
          <ArrowLeft className="w-4 h-4" /> Back to home
        </button>

        <div className="flex-1 flex flex-col justify-center relative z-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" fill="white" />
            </div>
            <span className="font-bold text-2xl">MediCompanion</span>
          </div>
          <h2 className="text-4xl font-black mb-4 leading-tight">
            Your health, always within reach.
          </h2>
          <p className="text-primary-200 text-lg leading-relaxed mb-10">
            Manage prescriptions, track appointments, and keep your emergency contacts one tap away.
          </p>

          <div className="space-y-4">
            {[
              { icon: Lock, text: 'Your data stays on your device' },
              { icon: CheckCircle, text: 'Free to use, no credit card needed' },
              { icon: CheckCircle, text: 'Emergency alerts to your loved ones' },
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-3 text-primary-100">
                <item.icon className="w-5 h-5 text-primary-300 flex-shrink-0" />
                <span className="text-sm">{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="lg:hidden flex justify-start mb-8">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1.5 text-slate-500 hover:text-slate-700 text-sm"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          </div>

          {/* Tab switcher */}
          <div className="flex bg-slate-100 rounded-xl p-1 mb-8">
            <button
              onClick={() => { setTab('login'); setError('') }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${tab === 'login' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Sign In
            </button>
            <button
              onClick={() => { setTab('register'); setError('') }}
              className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200 ${tab === 'register' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Create Account
            </button>
          </div>

          <div className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900">
              {tab === 'login' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              {tab === 'login' ? 'Sign in to access your health dashboard.' : 'Get started with your personal health companion.'}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-xl px-4 py-3 mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  name="username"
                  type="text"
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={handleChange}
                  className="input pl-10"
                  autoFocus
                />
              </div>
            </div>

            {tab === 'register' && (
              <div>
                <label className="label">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={handleChange}
                    className="input pl-10"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  placeholder={tab === 'login' ? 'Enter your password' : 'Create a password (min 6 chars)'}
                  value={form.password}
                  onChange={handleChange}
                  className="input pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {tab === 'register' && (
              <div>
                <label className="label">Confirm password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    name="confirm"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Repeat your password"
                    value={form.confirm}
                    onChange={handleChange}
                    className="input pl-10"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3.5 mt-2 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {tab === 'login' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                tab === 'login' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>

          <p className="text-center text-slate-400 text-xs mt-6">
            Demo prototype. Any username & password works.
          </p>
        </div>
      </div>
    </div>
  )
}
