import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard, Users, ClipboardCheck, UserSquare2,
  FileBarChart2, Bell, LogOut,
} from 'lucide-react'
import clsx from 'clsx'
import { listSubmissions } from '@packages/client'
import { useApiData } from '../lib/useApiData'
import { useAuth } from '../lib/AuthContext'

const navItems = [
  { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/admin/mentor-board', icon: Users, label: 'Mentor Board' },
  { to: '/admin/submissions', icon: ClipboardCheck, label: 'Submissions' },
  { to: '/admin/students', icon: UserSquare2, label: 'Student Details' },
  { to: '/admin/reports', icon: FileBarChart2, label: 'Reports' },
]

export default function AdminSidebar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { data: pendingSubmissions } = useApiData(() => listSubmissions({ status: 'pending' }), [])
  const pendingCount = pendingSubmissions?.length ?? 0

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <aside className="w-64 bg-white border-r border-slate-100 flex flex-col h-screen sticky top-0 shadow-sm">
      <div className="p-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <img src="/logo-icon.png" alt="BISTEC Hearts Academy" className="h-12 object-contain flex-shrink-0" />
          <div>
            <p className="text-[10px] font-bold tracking-widest text-slate-400 uppercase leading-none">BISTEC</p>
            <p className="text-base font-bold text-brand-blue leading-tight font-display">Hearts</p>
            <p className="text-sm font-bold text-brand-green leading-tight font-display">Academy</p>
          </div>
        </div>
      </div>

      <div className="px-6 py-3 border-b border-slate-100">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-teal bg-brand-bg-teal px-3 py-1 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-teal inline-block" />
          Admin / Mentor
        </span>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to}>
            {({ isActive }) => (
              <motion.div
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.97 }}
                className={clsx(
                  'flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors relative',
                  isActive
                    ? 'bg-gradient-to-r from-brand-bg-blue to-brand-bg-teal text-brand-navy border border-brand-blue/20'
                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
                )}
              >
                <Icon className={clsx('w-4.5 h-4.5', isActive ? 'text-brand-blue' : 'text-slate-400')} size={18} />
                {label}
                {label === 'Submissions' && pendingCount > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {pendingCount}
                  </span>
                )}
                {isActive && label !== 'Submissions' && (
                  <motion.div layoutId="adminActiveDot" className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-blue" />
                )}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div
          className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer group"
          onClick={handleLogout}
          title="Sign out"
        >
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-teal to-brand-blue flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
            {user?.name
              ? user.name.split(' ').filter(Boolean).map((p) => p[0]).join('').slice(0, 2).toUpperCase()
              : 'AD'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-700 truncate">{user?.name ?? 'Admin'}</p>
            <p className="text-xs text-slate-400 truncate">Mentor · Admin</p>
          </div>
          <LogOut size={15} className="text-slate-300 group-hover:text-red-400 transition-colors" />
        </div>
      </div>
    </aside>
  )
}
