import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2, Clock, Eye, Star, Calendar, Bell,
  MessageSquare, TrendingUp, Zap, ChevronRight,
} from 'lucide-react'
// Star still used in STATS icon

const STUDENT = { name: 'Sarah', rank: null }

const STATS = [
  { label: 'Pending Tasks', value: 3, icon: Clock, text: 'text-amber-500', bg: 'bg-amber-50', filter: 'Pending' },
  { label: 'Completed Tasks', value: 12, icon: CheckCircle2, text: 'text-emerald-500', bg: 'bg-emerald-50', filter: 'All' },
  { label: 'Tasks in Review', value: 2, icon: Eye, text: 'text-violet-500', bg: 'bg-violet-50', filter: 'Waiting Review' },
  { label: 'Reviewed Tasks', value: 8, icon: Star, text: 'text-sky-500', bg: 'bg-sky-50', filter: 'Reviewed' },
]

const CURRENT_MONTH = 1
const TOTAL_MONTHS = 6
const MONTHS = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6']

const MEETINGS = [
  { id: 1, title: 'Team Standup', date: 'Tomorrow', time: '10:00 AM', dot: 'bg-brand-blue' },
  { id: 2, title: 'Mentor Check-in', date: 'Thu, Aug 6', time: '2:00 PM', dot: 'bg-brand-teal' },
  { id: 3, title: 'IRP Progress Review', date: 'Mon, Aug 10', time: '9:00 AM', dot: 'bg-brand-green-light' },
]

const REMINDERS = [
  { id: 1, text: 'Submit weekly report by Friday', urgent: true },
  { id: 2, text: 'Update task progress tracker', urgent: false },
]

const FEEDBACK = {
  mentor: 'Dr. M. Rahman',
  initials: 'MR',
  date: '2 days ago',
  subject: 'Week 3 Review',
  rating: 4,
  note: "Excellent progress on your deliverables! Your attention to detail in the documentation has been outstanding. Keep pushing — you're building great momentum!",
}

const cardVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } },
}

function ProgressBar() {
  const pct = (CURRENT_MONTH / TOTAL_MONTHS) * 100
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="bg-white rounded-2xl p-5 shadow-card border border-slate-100"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Program Progress</h2>
          <p className="text-xs text-slate-400 mt-0.5">IRP 6-Month Journey</p>
        </div>
        <div className="text-right">
          <span className="text-xl font-bold text-gradient font-display">{CURRENT_MONTH}</span>
          <span className="text-slate-400 text-sm font-medium">/{TOTAL_MONTHS}</span>
          <p className="text-xs text-slate-400">months</p>
        </div>
      </div>
      <div className="h-2 bg-slate-100 rounded-full mb-4 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ delay: 0.6, duration: 1.4, ease: [0.34, 1.2, 0.64, 1] }}
          className="h-full rounded-full gradient-brand"
        />
      </div>
      <div className="flex justify-between mb-4">
        {MONTHS.map((m, i) => {
          const done = i + 1 <= CURRENT_MONTH
          const current = i + 1 === CURRENT_MONTH
          return (
            <div key={m} className="flex flex-col items-center gap-1">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.6 + i * 0.08, type: 'spring', stiffness: 500 }}
                className={`rounded-full border-2 transition-all ${
                  current ? 'w-3.5 h-3.5 bg-brand-blue border-brand-blue shadow-glow'
                  : done ? 'w-3 h-3 bg-brand-teal border-brand-teal'
                  : 'w-2.5 h-2.5 bg-white border-slate-300'
                }`}
              />
              <span className={`text-[9px] font-medium ${current ? 'text-brand-blue' : done ? 'text-slate-500' : 'text-slate-300'}`}>
                {m}
              </span>
            </div>
          )
        })}
      </div>
      <div className="flex items-center gap-1.5">
        <TrendingUp size={13} className="text-brand-blue" />
        <p className="text-xs text-slate-500">
          You're <span className="font-semibold text-brand-blue">on track</span> — great momentum!
        </p>
      </div>
    </motion.div>
  )
}

export default function Dashboard() {
  const navigate = useNavigate()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="p-6 lg:p-8 min-h-screen">

      {/* Hero banner */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55 }}
        className="relative overflow-hidden gradient-hero rounded-3xl p-6 mb-5 text-white shadow-lg"
      >
        <div className="absolute right-0 top-0 h-full w-56 pointer-events-none opacity-10">
          <div className="absolute right-6 top-3 w-36 h-36 rounded-full bg-white" />
          <div className="absolute right-24 bottom-2 w-20 h-20 rounded-full bg-white" />
        </div>
        <motion.div
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-8 top-1/2 -translate-y-1/2 text-5xl opacity-20 pointer-events-none"
        >
          ❤️
        </motion.div>
        <div className="relative">
          <p className="text-blue-200 text-sm font-medium mb-0.5">{greeting}, {STUDENT.name}! 👋</p>
          <h1 className="text-xl lg:text-2xl font-bold font-display mb-1">You're crushing it today! 🔥</h1>
          <p className="text-blue-200 text-xs">Monday, August 4, 2026 · IRP Month {CURRENT_MONTH} of {TOTAL_MONTHS}</p>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.5, type: 'spring' }}
            className="mt-3 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-3.5 py-1.5"
          >
            <Zap size={13} className="text-yellow-300" />
            <span className="text-xs font-semibold">5-day streak! Keep going!</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Compact stats strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18, duration: 0.4 }}
        className="grid grid-cols-4 gap-3 mb-5"
      >
        {STATS.map((s, i) => {
          const Icon = s.icon
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.07, duration: 0.4, ease: 'easeOut' }}
              whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(`/tasks?filter=${encodeURIComponent(s.filter)}`)}
              className="bg-white rounded-2xl border border-slate-100 shadow-card flex flex-col items-center py-5 px-3 gap-1.5 cursor-pointer transition-shadow"
            >
              <div className={`p-2 rounded-xl ${s.bg}`}>
                <Icon size={16} className={s.text} />
              </div>
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.35 + i * 0.07 }}
                className={`text-2xl font-bold font-display ${s.text}`}
              >
                {s.value}
              </motion.span>
              <span className="text-[11px] text-slate-400 font-medium text-center leading-tight">{s.label}</span>
            </motion.div>
          )
        })}
      </motion.div>

      {/* Meetings + Reminders & Feedback side by side */}
      <div className="grid lg:grid-cols-2 gap-5 mb-5">

        {/* Upcoming meetings + reminders */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.28, duration: 0.5 }}
          className="bg-white rounded-2xl p-5 shadow-card border border-slate-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Upcoming Meetings</h2>
              <p className="text-xs text-slate-400 mt-0.5">Your schedule this week</p>
            </div>
            <div className="p-2 rounded-xl bg-brand-bg-blue">
              <Calendar size={15} className="text-brand-blue" />
            </div>
          </div>

          <div className="space-y-0.5 mb-4">
            {MEETINGS.map((m, i) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.35 + i * 0.07 }}
                whileHover={{ x: 4 }}
                className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-default group"
              >
                <div className={`w-2 h-2 rounded-full ${m.dot} flex-shrink-0`} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-700 truncate">{m.title}</p>
                  <p className="text-[11px] text-slate-400">{m.date} · {m.time}</p>
                </div>
                <ChevronRight size={13} className="text-slate-300 group-hover:text-slate-400 transition-colors" />
              </motion.div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2 mb-2">
              <Bell size={13} className="text-amber-500" />
              <h3 className="text-[10px] font-bold text-slate-600 uppercase tracking-wide">Reminders</h3>
            </div>
            <div className="space-y-1.5">
              {REMINDERS.map((r) => (
                <div key={r.id} className="flex items-start gap-2">
                  <span className={`text-xs mt-0.5 flex-shrink-0 ${r.urgent ? 'text-red-400' : 'text-slate-300'}`}>•</span>
                  <p className={`text-xs leading-relaxed ${r.urgent ? 'text-red-600 font-medium' : 'text-slate-500'}`}>
                    {r.text}
                    {r.urgent && (
                      <span className="ml-1.5 inline-flex items-center text-[10px] bg-red-50 text-red-500 px-1.5 py-0.5 rounded-full font-semibold border border-red-100">
                        Urgent
                      </span>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Mentor feedback */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.33, duration: 0.5 }}
          className="bg-white rounded-2xl p-5 shadow-card border border-slate-100"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-800">Latest Mentor Feedback</h2>
              <p className="text-xs text-slate-400 mt-0.5">Most recent note from your mentor</p>
            </div>
            <div className="p-2 rounded-xl bg-brand-bg-teal">
              <MessageSquare size={15} className="text-brand-teal" />
            </div>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="w-10 h-10 rounded-full gradient-brand flex items-center justify-center text-white font-bold text-xs flex-shrink-0 shadow-sm"
            >
              {FEEDBACK.initials}
            </motion.div>
            <div>
              <p className="text-sm font-bold text-slate-800">{FEEDBACK.mentor}</p>
              <p className="text-xs text-slate-400">{FEEDBACK.subject} · {FEEDBACK.date}</p>
            </div>
          </div>

          <div className="relative bg-gradient-to-br from-sky-50 via-white to-teal-50 rounded-xl p-3.5 border border-sky-100 mb-4">
            <span className="absolute top-1 left-2.5 text-3xl leading-none text-brand-blue/20 font-serif select-none">"</span>
            <p className="text-xs text-slate-600 leading-relaxed pl-3 pt-2.5 italic">{FEEDBACK.note}</p>
            <span className="absolute bottom-1 right-2.5 text-3xl leading-none text-brand-blue/20 font-serif select-none rotate-180">"</span>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => navigate('/feedback')}
            className="w-full text-xs font-semibold text-brand-blue bg-brand-bg-blue hover:bg-sky-100 py-2 rounded-xl transition-colors"
          >
            View All Feedback
          </motion.button>
        </motion.div>
      </div>

      {/* Program progress */}
      <ProgressBar />

      <div className="h-6" />
    </div>
  )
}
