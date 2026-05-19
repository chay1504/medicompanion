import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Heart, Pill, CalendarDays, Users, Ambulance, Bot,
  ShieldCheck, Bell, ArrowRight, ChevronDown,
  CheckCircle, Star, Phone, Lock, Zap
} from 'lucide-react'

function useScrollReveal() {
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) e.target.classList.add('visible')
      }),
      { threshold: 0.12 }
    )
    document.querySelectorAll('.reveal').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])
}

function useParallax(ref, speed = 0.3) {
  useEffect(() => {
    const handleScroll = () => {
      if (ref.current) {
        ref.current.style.transform = `translateY(${window.scrollY * speed}px)`
      }
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [ref, speed])
}

const features = [
  {
    icon: Pill,
    color: 'bg-blue-50 text-blue-600',
    title: 'Prescription Hub',
    desc: 'Upload prescriptions, track active medications, and build a complete medication schedule — all in one place.',
  },
  {
    icon: CalendarDays,
    color: 'bg-emerald-50 text-emerald-600',
    title: 'Appointments Calendar',
    desc: 'Log doctor visits, upload reports, and never miss a follow-up with an intuitive monthly calendar view.',
  },
  {
    icon: Users,
    color: 'bg-purple-50 text-purple-600',
    title: 'My Care Team',
    desc: 'Your complete doctor directory — auto-built from your appointment history. One tap to call or message.',
  },
  {
    icon: Bell,
    color: 'bg-amber-50 text-amber-600',
    title: 'Medication Reminders',
    desc: 'Time-based medication alerts sent to your browser and email, so you never miss a dose again.',
  },
  {
    icon: Ambulance,
    color: 'bg-red-50 text-red-600',
    title: 'Emergency Dispatch',
    desc: 'One-touch ambulance simulation. Select your nearest hospital and track dispatch in real time.',
  },
  {
    icon: Bot,
    color: 'bg-teal-50 text-teal-600',
    title: 'MediBot Assistant',
    desc: 'Ask anything about your medications, upload a prescription photo for analysis, and get instant health guidance.',
  },
]

const steps = [
  {
    num: '01',
    title: 'Set up your profile',
    desc: 'Tell us your age, conditions, and emergency contacts. Takes two minutes.',
  },
  {
    num: '02',
    title: 'Upload your prescriptions',
    desc: 'Drag in your prescription photos. We help you turn them into a daily medication schedule.',
  },
  {
    num: '03',
    title: 'Stay on track, stay safe',
    desc: 'Get reminders, log appointments, and have your emergency team ready at the touch of a button.',
  },
]

const testimonials = [
  {
    name: 'Margaret T.',
    role: 'Managing Type 2 Diabetes for 8 years',
    text: 'I used to keep my prescriptions in a shoebox. Now everything is in one place — my meds, my doctors, my appointments. I finally feel in control.',
    stars: 5,
  },
  {
    name: 'Ravi S.',
    role: 'Caregiver for elderly parent',
    text: 'The emergency SOS feature alone is worth it. I know that if something happens, my number gets called immediately. That peace of mind is invaluable.',
    stars: 5,
  },
  {
    name: 'Linda P.',
    role: 'Hypertension & Heart Condition',
    text: 'Three doctors, five medications, monthly blood tests. I was drowning. MediCompanion turned chaos into something manageable.',
    stars: 5,
  },
]

const stats = [
  { value: '94%', label: 'of patients miss doses due to lack of reminders' },
  { value: '3.2×', label: 'more effective when medication is tracked digitally' },
  { value: '68%', label: 'of chronic patients manage 3+ conditions simultaneously' },
]

export default function Landing() {
  const navigate = useNavigate()
  const heroRef = useRef(null)
  const bgRef = useRef(null)
  useScrollReveal()
  useParallax(bgRef, 0.15)

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary-700 rounded-xl flex items-center justify-center">
              <Heart className="w-4 h-4 text-white" fill="white" />
            </div>
            <span className="font-bold text-slate-800 text-lg">MediCompanion</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/auth')}
              className="text-slate-600 hover:text-slate-900 font-medium text-sm transition-colors px-3 py-2"
            >
              Sign in
            </button>
            <button
              onClick={() => navigate('/auth?tab=register')}
              className="btn-primary text-sm py-2.5 px-5"
            >
              Get Started Free
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden pt-20">
        {/* Background pattern */}
        <div ref={bgRef} className="absolute inset-0 parallax-layer pointer-events-none select-none">
          <div className="absolute inset-0" style={{
            backgroundImage: 'radial-gradient(circle at 20% 30%, rgba(15,52,96,0.06) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(13,148,136,0.06) 0%, transparent 50%)'
          }} />
          {/* Floating circles */}
          <div className="absolute top-24 left-12 w-32 h-32 border border-primary-100 rounded-full opacity-60 animate-spin-slow" style={{ animationDuration: '20s' }} />
          <div className="absolute top-40 left-20 w-16 h-16 border border-teal-100 rounded-full opacity-80 animate-spin-slow" style={{ animationDuration: '15s', animationDirection: 'reverse' }} />
          <div className="absolute bottom-32 right-16 w-48 h-48 border border-primary-50 rounded-full opacity-50 animate-spin-slow" style={{ animationDuration: '25s' }} />
          <div className="absolute top-1/3 right-24 w-24 h-24 border border-teal-100 rounded-full opacity-60 animate-bounce-gentle" />

          {/* Floating medical icons */}
          <div className="absolute top-1/4 left-8 lg:left-20 animate-bounce-gentle" style={{ animationDelay: '0s' }}>
            <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shadow-sm border border-blue-100">
              <Pill className="w-5 h-5 text-blue-500" />
            </div>
          </div>
          <div className="absolute top-1/3 right-8 lg:right-20 animate-bounce-gentle" style={{ animationDelay: '0.5s' }}>
            <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center shadow-sm border border-emerald-100">
              <CalendarDays className="w-5 h-5 text-emerald-500" />
            </div>
          </div>
          <div className="absolute bottom-1/3 left-12 lg:left-32 animate-bounce-gentle" style={{ animationDelay: '1s' }}>
            <div className="w-12 h-12 bg-red-50 rounded-2xl flex items-center justify-center shadow-sm border border-red-100">
              <ShieldCheck className="w-5 h-5 text-red-500" />
            </div>
          </div>
          <div className="absolute bottom-1/4 right-12 lg:right-32 animate-bounce-gentle" style={{ animationDelay: '1.5s' }}>
            <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center shadow-sm border border-purple-100">
              <Bell className="w-5 h-5 text-purple-500" />
            </div>
          </div>
        </div>

        <div ref={heroRef} className="relative z-10 max-w-4xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-primary-50 border border-primary-100 text-primary-700 rounded-full px-4 py-2 text-sm font-medium mb-8">
            <Zap className="w-3.5 h-3.5" />
            <span>Your personal health companion</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-slate-900 leading-[1.05] mb-6 tracking-tight">
            Medicine, finally{' '}
            <span className="text-primary-700 relative">
              organized
              <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                <path d="M2 8 Q75 2 150 8 Q225 14 298 8" stroke="#0F3460" strokeWidth="3" strokeLinecap="round" fill="none" />
              </svg>
            </span>
            .
          </h1>

          <p className="text-xl md:text-2xl text-slate-500 leading-relaxed mb-10 max-w-2xl mx-auto font-light">
            Managing 4 medications, 3 doctors, and 2 emergency contacts shouldn't require a system degree.
            MediCompanion does the hard part for you.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <button
              onClick={() => navigate('/auth?tab=register')}
              className="btn-primary text-base py-4 px-8 flex items-center justify-center gap-2 group"
            >
              Start managing your health
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/auth')}
              className="btn-secondary text-base py-4 px-8"
            >
              Sign in to your account
            </button>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-400 text-sm">
            <span className="flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Private & secure</span>
            <span className="flex items-center gap-1.5"><CheckCircle className="w-3.5 h-3.5" /> Free to use</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-3.5 h-3.5" /> Emergency-ready</span>
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-gentle opacity-40">
          <ChevronDown className="w-5 h-5 text-slate-400" />
        </div>
      </section>

      {/* Stats band */}
      <section className="bg-primary-700 py-16">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-10 text-center">
          {stats.map((s, i) => (
            <div key={i} className={`reveal reveal-delay-${i+1}`}>
              <div className="text-5xl font-black text-white mb-2">{s.value}</div>
              <div className="text-primary-200 text-sm leading-snug max-w-xs mx-auto">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Problem section */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <div className="reveal text-center mb-16">
            <p className="text-sm font-semibold text-teal-600 tracking-widest uppercase mb-3">The Problem</p>
            <h2 className="section-heading mb-4">Your health shouldn't live in a shoebox.</h2>
            <p className="section-subheading max-w-2xl mx-auto">
              Between crumpled prescription slips, calendar app reminders that get swiped away, and doctor contact info buried in WhatsApp chats — managing chronic health is a full-time job.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                emoji: '😰',
                title: 'The Chronic Patient',
                desc: '"I missed my Metformin twice this week because I couldn\'t remember if I took it."',
              },
              {
                emoji: '👴',
                title: 'The Elderly User',
                desc: '"There was an emergency and no one knew who to call. We had no list, no numbers."',
              },
              {
                emoji: '🧑‍⚕️',
                title: 'The Caregiver',
                desc: '"I manage my mother\'s five medications and four doctors. There\'s no single place to see everything."',
              },
            ].map((p, i) => (
              <div key={i} className={`reveal reveal-delay-${i+1} card p-6`}>
                <div className="text-4xl mb-4">{p.emoji}</div>
                <h3 className="font-semibold text-slate-800 mb-2">{p.title}</h3>
                <p className="text-slate-500 text-sm italic leading-relaxed">"{p.desc.replace(/^"|"$/g, '')}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="reveal text-center mb-16">
            <p className="text-sm font-semibold text-teal-600 tracking-widest uppercase mb-3">Features</p>
            <h2 className="section-heading mb-4">Everything your health needs, in one place.</h2>
            <p className="section-subheading max-w-xl mx-auto">
              MediCompanion isn't just an app — it's the health infrastructure you never had.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={i}
                className={`reveal reveal-delay-${(i % 3) + 1} card p-6 hover:shadow-card-hover transition-shadow duration-300 group cursor-default`}
              >
                <div className={`w-12 h-12 ${f.color} rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-slate-800 mb-2">{f.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 bg-primary-700">
        <div className="max-w-5xl mx-auto">
          <div className="reveal text-center mb-16">
            <p className="text-sm font-semibold text-primary-200 tracking-widest uppercase mb-3">How It Works</p>
            <h2 className="text-3xl font-bold text-white mb-4">Up and running in minutes.</h2>
            <p className="text-primary-200 max-w-xl mx-auto">
              No complex setups. No steep learning curves. Just a few steps to a completely organized health dashboard.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s, i) => (
              <div key={i} className={`reveal reveal-delay-${i+1} text-center`}>
                <div className="text-7xl font-black text-primary-500 mb-4 opacity-60">{s.num}</div>
                <h3 className="font-bold text-white text-lg mb-2">{s.title}</h3>
                <p className="text-primary-200 text-sm leading-relaxed">{s.desc}</p>
                {i < steps.length - 1 && (
                  <div className="hidden md:flex items-center justify-end absolute -right-4 top-10">
                    <ArrowRight className="w-5 h-5 text-primary-400" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="reveal text-center mb-16">
            <p className="text-sm font-semibold text-teal-600 tracking-widest uppercase mb-3">Stories</p>
            <h2 className="section-heading mb-4">Real people, real peace of mind.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <div key={i} className={`reveal reveal-delay-${i+1} card p-6`}>
                <div className="flex mb-3">
                  {[...Array(t.stars)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 text-amber-400" fill="#FBBF24" />
                  ))}
                </div>
                <p className="text-slate-600 text-sm leading-relaxed mb-4 italic">"{t.text}"</p>
                <div className="border-t border-slate-100 pt-3">
                  <p className="font-semibold text-slate-800 text-sm">{t.name}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-3xl mx-auto text-center reveal">
          <div className="w-16 h-16 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Heart className="w-8 h-8 text-primary-700" />
          </div>
          <h2 className="section-heading mb-4">Your health deserves better tools.</h2>
          <p className="section-subheading mb-8 max-w-xl mx-auto">
            Join thousands of patients, caregivers, and families who've already taken control.
          </p>
          <button
            onClick={() => navigate('/auth?tab=register')}
            className="btn-primary text-base py-4 px-10 inline-flex items-center gap-2 group"
          >
            Get started — it's free
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
          <p className="text-xs text-slate-400 mt-4">No credit card required. Works in your browser.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-slate-50 py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary-700 rounded-lg flex items-center justify-center">
              <Heart className="w-3.5 h-3.5 text-white" fill="white" />
            </div>
            <span className="font-bold text-slate-700">MediCompanion</span>
          </div>
          <p className="text-slate-400 text-sm text-center">
            MVP Prototype · For demonstration purposes only · Not for clinical use
          </p>
          <div className="flex gap-4 text-slate-400 text-sm">
            <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" /> Private</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-3 h-3" /> Secure</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
