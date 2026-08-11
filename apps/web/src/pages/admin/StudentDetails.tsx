import { motion } from 'framer-motion'
import { useParams, useNavigate } from 'react-router-dom'
import {
  CalendarCheck, ClipboardList, TrendingUp,
  CheckCircle2, Clock, ArrowLeft, Star,
} from 'lucide-react'
import {
  getStudent,
  getStudentProgress,
  listAttendance,
  listBatches,
  listSubmissions,
  listTasks,
} from '@packages/client'
import clsx from 'clsx'
import { useApiData } from '../../lib/useApiData'
import { batchColorClasses } from '../../lib/uiColors'

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs text-slate-500 mb-1">
        <span>{label}</span>
        <span className="font-bold text-slate-700">{value}%</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: [0.34, 1.2, 0.64, 1] }}
          className="h-full rounded-full gradient-brand"
        />
      </div>
    </div>
  )
}

export default function StudentDetails() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const { data, error } = useApiData(() => {
    if (!id) return Promise.reject(new Error('Missing student id'))
    return Promise.all([
      getStudent(id),
      listBatches(),
      listTasks(),
      listSubmissions({ studentId: id }),
      listAttendance(id),
      getStudentProgress(id),
    ]).then(([student, batches, tasks, submissions, attendance, monthlyProgress]) => ({
      student,
      batches,
      tasks,
      submissions,
      attendance,
      monthlyProgress,
    }))
  }, [id])

  if (error || !data) {
    return (
      <div className="p-8 text-center">
        <p className="text-slate-400 text-sm">{error ? 'Student not found.' : 'Loading…'}</p>
        {error && (
          <button onClick={() => navigate('/admin/students')} className="mt-4 text-brand-blue text-sm font-semibold hover:underline">
            Back to Students
          </button>
        )}
      </div>
    )
  }

  const { student, batches, tasks, submissions: studentSubs, attendance, monthlyProgress } = data
  const batch = batches.find((b) => b.id === student.batchId)
  const colors = batchColorClasses(batch?.color)
  const studentTasks = tasks.filter((t) => t.batchId === student.batchId)

  const presentDays = attendance.filter((r) => r.status === 'present').length
  const lateDays = attendance.filter((r) => r.status === 'late').length
  const absentDays = attendance.filter((r) => r.status === 'absent').length

  const approvedSubs = studentSubs.filter((s) => s.status === 'approved')
  const avgGrade = approvedSubs.length
    ? Math.round(approvedSubs.reduce((a, s) => {
        const task = tasks.find((t) => t.id === s.taskId)
        return a + ((s.score ?? 0) / (task?.maxScore || 100)) * 100
      }, 0) / approvedSubs.length)
    : null

  return (
    <div className="p-6 lg:p-8 min-h-screen">
      {/* Back */}
      <motion.button
        initial={{ opacity: 0, x: -8 }}
        animate={{ opacity: 1, x: 0 }}
        onClick={() => navigate('/admin/students')}
        className="flex items-center gap-2 text-sm text-slate-500 hover:text-brand-blue transition-colors mb-5 font-medium"
      >
        <ArrowLeft size={15} /> All Students
      </motion.button>

      {/* Profile card */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
        className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 mb-5">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl gradient-brand flex items-center justify-center text-white font-bold text-xl flex-shrink-0 shadow-sm">
            {student.initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <h1 className="text-xl font-bold text-slate-800 font-display">{student.name}</h1>
                <p className="text-xs text-slate-400">{student.email}</p>
              </div>
              <div className="flex gap-2 flex-wrap">
                <span className={clsx('text-[10px] font-bold px-3 py-1 rounded-full', colors.bg, colors.text)}>
                  {batch?.name}
                </span>
                <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-brand-bg-blue text-brand-blue">
                  Month {student.month}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 mt-4">
              {[
                { label: 'Avg Score', value: `${student.avgScore}%`, icon: Star, color: 'text-brand-blue' },
                { label: 'Attendance', value: `${student.attendanceRate}%`, icon: CalendarCheck, color: 'text-brand-teal' },
                { label: 'Completion', value: `${student.completionRate}%`, icon: CheckCircle2, color: 'text-emerald-500' },
              ].map((m) => {
                const Icon = m.icon
                return (
                  <div key={m.label} className="text-center bg-slate-50 rounded-xl p-2.5">
                    <Icon size={13} className={clsx('mx-auto mb-1', m.color)} />
                    <p className={`text-base font-bold font-display ${m.color}`}>{m.value}</p>
                    <p className="text-[10px] text-slate-400">{m.label}</p>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-2 gap-5 mb-5">
        {/* Monthly progress */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
            <TrendingUp size={14} className="text-brand-blue" /> Monthly Progress
          </h2>
          {monthlyProgress.length === 0 ? (
            <p className="text-xs text-slate-400 text-center py-4">No monthly data yet</p>
          ) : (
            monthlyProgress.map((m) => (
              <div key={m.month} className="mb-4 last:mb-0">
                <p className="text-xs font-bold text-slate-600 mb-2">{m.month}</p>
                <ScoreBar label="Attendance" value={m.attendance} />
                <ScoreBar label="Task Score" value={m.taskScore} />
                <ScoreBar label="Completion" value={m.completion} />
              </div>
            ))
          )}
        </motion.div>

        {/* Attendance log */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
            <CalendarCheck size={14} className="text-brand-teal" /> Attendance History
          </h2>
          <div className="flex gap-3 mb-4 text-center">
            {[
              { label: 'Present', value: presentDays, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              { label: 'Late', value: lateDays, color: 'text-amber-600', bg: 'bg-amber-50' },
              { label: 'Absent', value: absentDays, color: 'text-red-500', bg: 'bg-red-50' },
            ].map((s) => (
              <div key={s.label} className={clsx('flex-1 rounded-xl p-2.5', s.bg)}>
                <p className={`text-lg font-bold font-display ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-slate-500">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-thin">
            {attendance.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-4">No records</p>
            ) : attendance.map((r, i) => (
              <div key={i} className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50">
                <span className="text-xs text-slate-600">{r.date}</span>
                <span className={clsx(
                  'text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize',
                  r.status === 'present' ? 'bg-emerald-100 text-emerald-700'
                    : r.status === 'absent' ? 'bg-red-100 text-red-500'
                    : 'bg-amber-100 text-amber-600'
                )}>
                  {r.status}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Tasks & submissions */}
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 mb-5">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
          <ClipboardList size={14} className="text-brand-blue" /> Tasks & Submissions
        </h2>
        {studentTasks.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-4">No tasks assigned yet</p>
        ) : (
          <div className="space-y-3">
            {studentTasks.map((task) => {
              const sub = studentSubs.find((s) => s.taskId === task.id)
              const statusMap = {
                approved: { label: 'Approved', cls: 'bg-emerald-100 text-emerald-700' },
                rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-500' },
                pending: { label: 'Pending Review', cls: 'bg-amber-100 text-amber-600' },
              }
              const status = sub ? statusMap[sub.status] : { label: 'Not Submitted', cls: 'bg-slate-100 text-slate-400' }
              return (
                <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-700 truncate">{task.title}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-slate-400">Max: {task.maxScore} pts</span>
                      {task.countsToEval && <span className="text-[10px] text-brand-blue font-semibold">Evaluation</span>}
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {sub?.score != null && (
                      <p className="text-sm font-bold text-brand-blue">{sub.score}/{task.maxScore}</p>
                    )}
                    <span className={clsx('text-[10px] font-bold px-2 py-0.5 rounded-full', status.cls)}>
                      {status.label}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </motion.div>

      {/* Evaluation summary */}
      {avgGrade !== null && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="bg-gradient-to-r from-brand-bg-blue to-brand-bg-teal rounded-2xl p-5 border border-brand-blue/20">
          <h2 className="text-sm font-bold text-brand-navy mb-3 flex items-center gap-2">
            <Star size={14} className="text-brand-blue" /> Evaluation Summary
          </h2>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-2xl font-bold font-display text-brand-blue">{avgGrade}%</p>
              <p className="text-[10px] text-slate-500">Avg Grade</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-display text-brand-teal">{approvedSubs.length}</p>
              <p className="text-[10px] text-slate-500">Tasks Passed</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-display text-emerald-500">{student.attendanceRate}%</p>
              <p className="text-[10px] text-slate-500">Attendance</p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="h-6" />
    </div>
  )
}
