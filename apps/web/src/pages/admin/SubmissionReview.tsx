import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  ClipboardCheck, Clock, CheckCircle2, XCircle, Bell,
  ChevronDown, Eye, MessageSquare,
} from 'lucide-react'
import { listStudents, listSubmissions, listTasks, reviewSubmission } from '@packages/client'
import type { Submission } from '@packages/client'
import clsx from 'clsx'
import { useApiData } from '../../lib/useApiData'

const STATUS_CONFIG = {
  pending: { label: 'Pending', bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200', icon: Clock },
  approved: { label: 'Approved', bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200', icon: CheckCircle2 },
  rejected: { label: 'Rejected', bg: 'bg-red-50', text: 'text-red-500', border: 'border-red-200', icon: XCircle },
}

export default function SubmissionReview() {
  const { data } = useApiData(
    () =>
      Promise.all([listSubmissions(), listStudents(), listTasks()]).then(([submissions, students, tasks]) => ({
        submissions,
        students,
        tasks,
      })),
    [],
  )
  const [submissions, setSubmissions] = useState<Submission[]>([])
  const students = data?.students ?? []
  const tasks = data?.tasks ?? []

  useEffect(() => {
    if (data) setSubmissions(data.submissions)
  }, [data])

  const [filter, setFilter] = useState('pending')
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [scores, setScores] = useState<Record<string, string>>({})
  const [feedbacks, setFeedbacks] = useState<Record<string, string>>({})

  const filtered = submissions.filter((s) => filter === 'all' || s.status === filter)

  const handleApprove = async (subId: string) => {
    const score = Number(scores[subId])
    if (!score) return toast.error('Enter a score before approving')
    try {
      const updated = await reviewSubmission(subId, { status: 'approved', score, feedback: feedbacks[subId] || '' })
      setSubmissions((prev) => prev.map((s) => (s.id === subId ? updated : s)))
      setExpandedId(null)
      toast.success('Submission approved!')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to approve submission')
    }
  }

  const handleReject = async (subId: string) => {
    if (!feedbacks[subId]?.trim()) return toast.error('Add feedback before rejecting')
    try {
      const updated = await reviewSubmission(subId, { status: 'rejected', feedback: feedbacks[subId] })
      setSubmissions((prev) => prev.map((s) => (s.id === subId ? updated : s)))
      setExpandedId(null)
      toast.success('Submission rejected with feedback')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to reject submission')
    }
  }

  const pendingCount = submissions.filter((s) => s.status === 'pending').length

  return (
    <div className="p-6 lg:p-8 min-h-screen">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-800 font-display">Submission Review</h1>
            <p className="text-xs text-slate-400 mt-1">Review and grade student task submissions</p>
          </div>
          {pendingCount > 0 && (
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-xs font-semibold px-4 py-2 rounded-xl"
            >
              <Bell size={13} />
              {pendingCount} new {pendingCount === 1 ? 'submission' : 'submissions'} need review
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Filter tabs */}
      <div className="flex gap-1 mb-5 bg-slate-100 p-1 rounded-xl w-fit">
        {['all', 'pending', 'approved', 'rejected'].map((f) => {
          const count = f === 'all' ? submissions.length : submissions.filter((s) => s.status === f).length
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={clsx(
                'text-sm font-medium px-4 py-2 rounded-lg transition-all capitalize flex items-center gap-1.5',
                filter === f ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-500 hover:text-slate-700'
              )}
            >
              {f}
              <span className={clsx('text-[10px] font-bold px-1.5 py-0.5 rounded-full', filter === f ? 'bg-brand-bg-blue text-brand-blue' : 'bg-slate-200 text-slate-500')}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Submissions list */}
      <div className="space-y-3">
        {filtered.length === 0 && (
          <div className="text-center py-16 text-slate-400 text-sm">No submissions in this category</div>
        )}
        {filtered.map((sub) => {
          const student = students.find((s) => s.id === sub.studentId)
          const task = tasks.find((t) => t.id === sub.taskId)
          const cfg = STATUS_CONFIG[sub.status]
          const StatusIcon = cfg.icon
          const isOpen = expandedId === sub.id

          return (
            <motion.div
              key={sub.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className={clsx('bg-white rounded-2xl shadow-card border overflow-hidden', cfg.border)}
            >
              {/* Header row */}
              <button
                onClick={() => setExpandedId(isOpen ? null : sub.id)}
                className="w-full flex items-center gap-4 p-4 text-left hover:bg-slate-50/60 transition-colors"
              >
                <div className="w-10 h-10 rounded-full gradient-brand flex items-center justify-center text-white font-bold text-xs flex-shrink-0">
                  {student?.initials}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800">{student?.name}</p>
                  <p className="text-xs text-slate-500 truncate">{task?.title}</p>
                </div>
                <span className="text-[10px] text-slate-400 flex-shrink-0 hidden sm:block">{sub.submittedAt}</span>
                <span className={clsx('inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full flex-shrink-0', cfg.bg, cfg.text)}>
                  <StatusIcon size={9} /> {cfg.label}
                </span>
                {sub.score !== null && (
                  <span className="text-xs font-bold text-brand-blue flex-shrink-0">{sub.score}/{task?.maxScore}</span>
                )}
                <ChevronDown size={15} className={clsx('text-slate-400 flex-shrink-0 transition-transform', isOpen && 'rotate-180')} />
              </button>

              {/* Expanded panel */}
              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 border-t border-slate-100 pt-4 space-y-4">
                      {/* Submission content */}
                      <div>
                        <p className="text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1.5">
                          <Eye size={11} /> Submission Content
                        </p>
                        <div className="bg-slate-50 rounded-xl p-3 text-xs text-slate-600 leading-relaxed">
                          {sub.content}
                        </div>
                      </div>

                      {/* Task info */}
                      {task && (
                        <div className="flex gap-4 text-xs text-slate-500">
                          <span>Max score: <strong className="text-slate-700">{task.maxScore} pts</strong></span>
                          <span>Weight: <strong className="text-slate-700">{task.weight}%</strong></span>
                          {task.countsToEval && <span className="text-brand-blue font-semibold">Counts to evaluation</span>}
                        </div>
                      )}

                      {sub.status === 'pending' && (
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5">Score (out of {task?.maxScore})</label>
                            <input
                              type="number"
                              min={0}
                              max={task?.maxScore}
                              value={scores[sub.id] || ''}
                              onChange={(e) => setScores((p) => ({ ...p, [sub.id]: e.target.value }))}
                              placeholder="e.g. 85"
                              className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <label className="block text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1.5">
                              <MessageSquare size={11} /> Feedback
                            </label>
                            <textarea
                              rows={2}
                              value={feedbacks[sub.id] || ''}
                              onChange={(e) => setFeedbacks((p) => ({ ...p, [sub.id]: e.target.value }))}
                              placeholder="Write feedback for the student…"
                              className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue resize-none"
                            />
                          </div>
                          <div className="sm:col-span-2 flex gap-3">
                            <motion.button
                              whileHover={{ scale: 1.01 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleApprove(sub.id)}
                              className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2"
                            >
                              <CheckCircle2 size={14} /> Approve
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.01 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={() => handleReject(sub.id)}
                              className="flex-1 py-2.5 bg-red-50 hover:bg-red-100 text-red-500 text-sm font-semibold rounded-xl border border-red-200 transition-colors flex items-center justify-center gap-2"
                            >
                              <XCircle size={14} /> Reject
                            </motion.button>
                          </div>
                        </div>
                      )}

                      {sub.status !== 'pending' && sub.feedback && (
                        <div className="bg-slate-50 rounded-xl p-3">
                          <p className="text-xs font-semibold text-slate-500 mb-1">Mentor Feedback</p>
                          <p className="text-xs text-slate-600 leading-relaxed">{sub.feedback}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )
        })}
      </div>

      <div className="h-6" />
    </div>
  )
}
