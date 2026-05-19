import React, { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Pill, CalendarDays, Users,
  Ambulance, Bot, LogOut, Menu, X, Heart, ChevronRight
} from 'lucide-react'
import { useApp } from '../context/AppContext'

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/prescriptions', icon: Pill, label: 'Prescriptions' },
  { to: '/calendar', icon: CalendarDays, label: 'Appointments' },
  { to: '/care-team', icon: Users, label: 'My Care Team' },
  { to: '/ambulance', icon: Ambulance, label: 'Ambulance' },
  { to: '/medibot', icon: Bot, label: 'MediBot' },
]

export default function Sidebar() {
  const { profile, logout } = useApp()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-primary-700 rounded-xl flex items-center justify-center flex-shrink-0">
            <Heart className="w-5 h-5 text-white" fill="white" />
          </div>
          <div>
            <span className="font-bold text-slate-800 text-base leading-tight block">MediCompanion</span>
            <span className="text-xs text-slate-400">Health Dashboard</span>
          </div>
        </div>
      </div>

      {/* Profile mini */}
      {profile && (
        <div className="px-4 py-4 mx-4 mt-4 bg-primary-50 rounded-xl border border-primary-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary-700 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {(profile.name || profile.email || 'U')[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-slate-800 text-sm truncate">{profile.name || 'User'}</p>
              <p className="text-xs text-slate-500 truncate">{profile.email}</p>
            </div>
          </div>
          {profile.diseases?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2.5">
              {profile.diseases.slice(0, 2).map((d, i) => (
                <span key={i} className="tag text-xs">{d}</span>
              ))}
              {profile.diseases.length > 2 && (
                <span className="tag text-xs">+{profile.diseases.length - 2}</span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `nav-item ${isActive ? 'nav-item-active hover:bg-primary-700 hover:text-white' : ''}`
            }
          >
            <Icon className="w-4.5 h-4.5 flex-shrink-0" style={{ width: 18, height: 18 }} />
            <span className="flex-1">{label}</span>
            <ChevronRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100" />
          </NavLink>
        ))}
      </nav>

      {/* Bottom */}
      <div className="px-3 pb-6 border-t border-slate-100 pt-3">
        <button
          onClick={handleLogout}
          className="nav-item w-full text-slate-500 hover:text-red-600 hover:bg-red-50"
        >
          <LogOut style={{ width: 18, height: 18 }} className="flex-shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 lg:w-64 bg-white border-r border-slate-100 h-screen sticky top-0 flex-shrink-0">
        <SidebarContent />
      </aside>

      {/* Mobile top bar */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary-700 rounded-lg flex items-center justify-center">
            <Heart className="w-4 h-4 text-white" fill="white" />
          </div>
          <span className="font-bold text-slate-800">MediCompanion</span>
        </div>
        <button
          onClick={() => setMobileOpen(v => !v)}
          className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center text-slate-600"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div
            className="md:hidden fixed inset-0 z-40 bg-slate-900/30"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="md:hidden fixed top-0 left-0 bottom-0 z-50 w-72 bg-white shadow-2xl overflow-y-auto">
            <SidebarContent />
          </aside>
        </>
      )}
    </>
  )
}
