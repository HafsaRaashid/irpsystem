import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import {
  Users, TrendingUp, CheckCircle2, CalendarCheck,
  Medal, Star, Activity, ChevronRight, BarChart2,
} from 'lucide-react'
import { listActivityFeed, listBatches, listStudents, listSubmissions } from '@packages/client'
import type { Student } from '@packages/client'
import { useApiData } from '../../lib/useApiData'
import { activityDotClass, batchColorClasses, formatRelativeTime } from '../../lib/uiColors'

function topStudents(students: Student[], batchId: string) {
  return [...students.filter((s) => s.batchId === batchId)]
    .sort((a, b) => b.avgScore - a.avgScore)
    .slice(0, 3)
}

const rankColors = ['text-yellow-500', 'text-slate-400', 'text-amber-600']
const medals = ['🥇', '🥈', '🥉']

export default function AdminDashboard() {
  const navigate = useNavigate()
  const { data } = useApiData(
    () =>
      Promise.all([listStudents(), listBatches(), listActivityFeed(), listSubmissions({ status: 'pending' })]).then(
        ([students, batches, activityFeed, pendingSubmissions]) => ({ students, batches, activityFeed, pendingSubmissions }),
      ),
    [],
  )
  const students = data?.students ?? []
  const batches = data?.batches ?? []
  const activityFeed = data?.activityFeed ?? []
  const pendingSubs = data?.pendingSubmissions.length ?? 0

  const totalStudents = students.length
  const avgAttendance = Math.round(students.reduce((a, s) => a + s.attendanceRate, 0) / (totalStudents || 1))
  const avgCompletion = Math.round(students.reduce((a, s) => a + s.completionRate, 0) / (totalStudents || 1))

  const SUMMARY_STATS = [
    { label: 'Total Interns', value: totalStudents, icon: Users, text: 'text-brand-blue', bg: 'bg-brand-bg-blue' },
    { label: 'Avg Attendance', value: `${avgAttendance}%`, icon: CalendarCheck, text: 'text-brand-teal', bg: 'bg-brand-bg-teal' },
    { label: 'Avg Completion', value: `${avgCompletion}%`, icon: CheckCircle2, text: 'text-emerald-500', bg: 'bg-emerald-50' },
    { label: 'Pending Reviews', value: pendingSubs, icon: Activity, text: 'text-red-500', bg: 'bg-red-50' },
  ]

  return (
    <div className="p-6 lg:p-8 min-h-screen">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative overflow-hidden gradient-hero rounded-3xl p-6 mb-5 text-white shadow-lg"
      >
        <div className="absolute right-0 top-0 h-full w-56 pointer-events-none opacity-10">
          <div className="absolute right-6 top-3 w-36 h-36 rounded-full bg-white" />
          <div className="absolute right-24 bottom-2 w-20 h-20 rounded-full bg-white" />
        </div>
        <div className="relative">
          <p className="text-blue-200 text-sm font-medium mb-0.5">Welcome back, Dr. Rahman 👋</p>
          <h1 className="text-xl lg:text-2xl font-bold font-display mb-1">Admin Dashboard</h1>
          <p className="text-blue-200 text-xs">Monday, August 4, 2026 · 2 Active Batches · 10 Interns</p>
          <div className="mt-3 inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 rounded-full px-3.5 py-1.5">
            <BarChart2 size={13} className="text-yellow-300" />
            <span className="text-xs font-semibold">{pendingSubs} submissions awaiting review</span>
          </div>
        </div>
      </motion.div>

      {/* Summary stats */}
      <div className="grid grid-cols-4 gap-3 mb-5">
        {SUMMARY_STATS.map((s, i) => {
          const Icon = s.icon
          return (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.07 }}
              whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
              className="bg-white rounded-2xl border border-slate-100 shadow-card flex flex-col items-center py-5 px-3 gap-1.5"
            >
              <div className={`p-2 rounded-xl ${s.bg}`}>
                <Icon size={16} className={s.text} />
              </div>
              <span className={`text-2xl font-bold font-display ${s.text}`}>{s.value}</span>
              <span className="text-[11px] text-slate-400 font-medium text-center leading-tight">{s.label}</span>
            </motion.div>
          )
        })}
      </div>

      {/* Batch performance boards */}
      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        {batches.map((batch, bi) => {
          const batchStudents = students.filter((s) => s.batchId === batch.id)
          const top = topStudents(students, batch.id)
          const batchAvgScore = Math.round(batchStudents.reduce((a, s) => a + s.avgScore, 0) / (batchStudents.length || 1))
          const batchAvgAtt = Math.round(batchStudents.reduce((a, s) => a + s.attendanceRate, 0) / (batchStudents.length || 1))
          const colors = batchColorClasses(batch.color)

          return (
            <motion.div
              key={batch.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + bi * 0.1 }}
              className="bg-white rounded-2xl p-5 shadow-card border border-slate-100"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Medal size={15} className="text-brand-blue" />
                    {batch.name} · Top Performers
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">{batch.label} · {batchStudents.length} interns</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400">Avg score</p>
                  <p className={`text-lg font-bold font-display ${colors.text}`}>{batchAvgScore}%</p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {top.map((s, idx) => (
                  <motion.div
                    key={s.id}
                    whileHover={{ x: 4 }}
                    onClick={() => navigate(`/admin/students/${s.id}`)}
                    className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 cursor-pointer transition-colors"
                  >
                    <span className="text-base flex-shrink-0">{medals[idx]}</span>
                    <div className={`w-8 h-8 rounded-full gradient-brand flex items-center justify-center text-white font-bold text-xs flex-shrink-0`}>
                      {s.initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-700 truncate">{s.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full gradient-brand"
                            style={{ width: `${s.avgScore}%` }}
                          />
                        </div>
                        <span className={`text-[10px] font-bold ${rankColors[idx]}`}>{s.avgScore}%</span>
                      </div>
                    </div>
                    <ChevronRight size={13} className="text-slate-300" />
                  </motion.div>
                ))}
              </div>

              <div className="flex gap-3 pt-3 border-t border-slate-100">
                <div className="flex-1 text-center">
                  <p className="text-lg font-bold font-display text-brand-teal">{batchAvgAtt}%</p>
                  <p className="text-[10px] text-slate-400">Avg Attendance</p>
                </div>
                <div className="flex-1 text-center border-l border-slate-100">
                  <p className="text-lg font-bold font-display text-brand-blue">
                    {Math.round(batchStudents.reduce((a, s) => a + s.completionRate, 0) / (batchStudents.length || 1))}%
                  </p>
                  <p className="text-[10px] text-slate-400">Avg Completion</p>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Latest activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl p-5 shadow-card border border-slate-100"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-bold text-slate-800">Latest Activity</h2>
            <p className="text-xs text-slate-400 mt-0.5">Recent submissions and updates</p>
          </div>
          <div className="p-2 rounded-xl bg-brand-bg-blue">
            <Activity size={15} className="text-brand-blue" />
          </div>
        </div>
        <div className="space-y-1">
          {activityFeed.map((item, i) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.42 + i * 0.05 }}
              className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors"
            >
              <div className={`w-2 h-2 rounded-full ${activityDotClass(item.type)} flex-shrink-0`} />
              <p className="text-xs text-slate-700 flex-1">
                <span className="font-semibold">{item.studentName}</span> {item.action}
              </p>
              <span className="text-[10px] text-slate-400 flex-shrink-0">{formatRelativeTime(item.occurredAt)}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="h-6" />
    </div>
  )
}
