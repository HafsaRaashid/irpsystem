import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
// AnimatePresence still used for feedback panel + task list exit animations
import {
  ClipboardList, Pencil, Check, X,
  Search, Filter, ChevronDown, ChevronUp, MessageSquare,
} from 'lucide-react'
import clsx from 'clsx'

interface TaskFeedback {
  mentor: string
  initials: string
  score: number
  note: string
  date: string
}

interface TaskItem {
  id: number
  title: string
  status: string
  due: string
  notes: string
  feedback: TaskFeedback | null
}

const INITIAL_TASKS: TaskItem[] = [
  { id: 3, title: 'Write unit tests', status: 'pending', due: 'Aug 10', notes: '', feedback: null },
  { id: 5, title: 'Create CI/CD pipeline', status: 'pending', due: 'Aug 12', notes: '', feedback: null },
  { id: 6, title: 'Implement dashboard UI', status: 'waiting-review', due: 'Aug 4', notes: 'Submitted for review', feedback: null },
  {
    id: 7,
    title: 'Write API documentation',
    status: 'reviewed',
    due: 'Aug 1',
    notes: 'Feedback incorporated',
    feedback: {
      mentor: 'Dr. M. Rahman',
      initials: 'MR',
      score: 4,
      note: 'Well-structured documentation. Endpoints are clearly described. Minor improvement needed on error codes section.',
      date: '2 days ago',
    },
  },
]

const STATUS_CONFIG = {
  pending:          { label: 'Pending',        styles: 'bg-amber-50 text-amber-600 border-amber-200' },
  'in-progress':    { label: 'In Progress',    styles: 'bg-sky-50 text-sky-600 border-sky-200' },
  completed:        { label: 'Completed',      styles: 'bg-emerald-50 text-emerald-600 border-emerald-200' },
  'waiting-review': { label: 'Waiting Review', styles: 'bg-violet-50 text-violet-600 border-violet-200' },
  reviewed:         { label: 'Reviewed',       styles: 'bg-teal-50 text-teal-600 border-teal-200' },
}

const STATUS_ORDER = ['pending', 'waiting-review']
const FILTERS = ['All', 'Pending', 'Waiting Review', 'Reviewed']
const filterToStatus: Record<string, string | null> = {
  'All': null, 'Pending': 'pending',
  'Waiting Review': 'waiting-review', 'Reviewed': 'reviewed',
}

function FeedbackPanel({ feedback }: { feedback: TaskFeedback }) {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      exit={{ opacity: 0, height: 0 }}
      transition={{ duration: 0.25 }}
      className="overflow-hidden"
    >
      <div className="mx-4 mb-3 bg-gradient-to-br from-teal-50 via-white to-sky-50 rounded-xl p-4 border border-teal-100">
        <div className="flex items-center gap-2.5 mb-2.5">
          <div className="w-8 h-8 rounded-full gradient-brand flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {feedback.initials}
          </div>
          <div className="flex-1">
            <p className="text-xs font-bold text-slate-700">{feedback.mentor}</p>
            <p className="text-[11px] text-slate-400">{feedback.date}</p>
          </div>
        </div>
        <p className="text-xs text-slate-600 leading-relaxed italic">"{feedback.note}"</p>
      </div>
    </motion.div>
  )
}

export default function Tasks() {
  const [searchParams] = useSearchParams()
  const [tasks, setTasks] = useState(INITIAL_TASKS)
  const [activeFilter, setActiveFilter] = useState(() => {
    const f = searchParams.get('filter')
    return f && FILTERS.includes(f) ? f : 'All'
  })

  useEffect(() => {
    const f = searchParams.get('filter')
    if (f && FILTERS.includes(f)) setActiveFilter(f)
  }, [searchParams])
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editData, setEditData] = useState({ title: '', due: '', notes: '' })
  const [expandedFeedback, setExpandedFeedback] = useState<number | null>(null)

  const cycleStatus = (id: number, currentStatus: string) => {
    if (currentStatus === 'reviewed') return
    setTasks((prev) => prev.map((t) => {
      if (t.id !== id) return t
      const next = STATUS_ORDER[(STATUS_ORDER.indexOf(t.status) + 1) % STATUS_ORDER.length]
      return { ...t, status: next }
    }))
  }

  const startEdit = (task: TaskItem) => {
    setEditingId(task.id)
    setEditData({ title: task.title, due: task.due, notes: task.notes })
  }

  const saveEdit = (id: number) => {
    if (!editData.title.trim()) return toast.error('Title cannot be empty')
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, ...editData } : t))
    setEditingId(null)
    toast.success('Task updated!')
  }

  const filtered = tasks.filter((t) => {
    const matchFilter = !filterToStatus[activeFilter] || t.status === filterToStatus[activeFilter]
    const matchSearch = t.title.toLowerCase().includes(search.toLowerCase())
    return matchFilter && matchSearch
  })

  return (
    <div className="p-6 lg:p-8 min-h-screen">
      <motion.div initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold text-slate-800 font-display">Tasks</h1>
        <p className="text-sm text-slate-400 mt-0.5">{tasks.length} tasks assigned to you</p>
      </motion.div>

      {/* Search + Filters */}
      <div className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 mb-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks…"
              className="w-full text-sm pl-9 pr-3.5 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 transition-all placeholder:text-slate-300" />
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <Filter size={13} />
            <span>{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <motion.button key={f} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
              onClick={() => setActiveFilter(f)}
              className={clsx('px-3 py-1 rounded-lg text-xs font-semibold transition-all',
                activeFilter === f ? 'gradient-brand text-white shadow-sm' : 'bg-slate-100 text-slate-500 hover:bg-slate-200')}>
              {f}
            </motion.button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <div className="bg-white rounded-2xl shadow-card border border-slate-100 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <ClipboardList size={36} className="mb-3 opacity-30" />
            <p className="text-sm font-medium">No tasks found</p>
            <p className="text-xs mt-0.5">Try adjusting your filter or search</p>
          </div>
        ) : (
          <AnimatePresence>
            {filtered.map((task, i) => (
              <motion.div key={task.id} layout
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }} transition={{ delay: i * 0.04 }}
                className="border-b border-slate-100 last:border-0">

                {editingId === task.id ? (
                  <div className="p-4 space-y-2.5 bg-slate-50">
                    <input autoFocus value={editData.title}
                      onChange={(e) => setEditData((p) => ({ ...p, title: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === 'Enter') saveEdit(task.id); if (e.key === 'Escape') setEditingId(null) }}
                      className="w-full text-sm px-3 py-2 rounded-xl border border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20" />
                    <div className="flex gap-2">
                      <input value={editData.due} onChange={(e) => setEditData((p) => ({ ...p, due: e.target.value }))}
                        placeholder="Due date"
                        className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue transition-all placeholder:text-slate-300" />
                      <input value={editData.notes} onChange={(e) => setEditData((p) => ({ ...p, notes: e.target.value }))}
                        placeholder="Notes"
                        className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue transition-all placeholder:text-slate-300" />
                    </div>
                    <div className="flex gap-2">
                      <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => saveEdit(task.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-xs font-semibold transition-colors">
                        <Check size={12} /> Save
                      </motion.button>
                      <button onClick={() => setEditingId(null)} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-500 hover:bg-slate-200 rounded-lg text-xs font-semibold transition-colors">
                        <X size={12} /> Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className={clsx('flex items-center gap-3 px-4 py-3.5 transition-colors', task.status !== 'reviewed' && 'hover:bg-slate-50/50')}>
                      <button
                        onClick={() => cycleStatus(task.id, task.status)}
                        disabled={task.status === 'reviewed'}
                        title={task.status === 'reviewed' ? 'Reviewed tasks cannot be changed' : 'Click to cycle status'}
                        className={clsx(
                          'text-[11px] font-semibold px-2.5 py-1 rounded-lg border flex-shrink-0 transition-all',
                          STATUS_CONFIG[task.status].styles,
                          task.status !== 'reviewed' ? 'hover:opacity-80 cursor-pointer' : 'cursor-default'
                        )}>
                        {STATUS_CONFIG[task.status].label}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={clsx('text-sm font-medium truncate', task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-700')}>
                          {task.title}
                        </p>
                        {task.notes && <p className="text-xs text-slate-400 truncate mt-0.5">{task.notes}</p>}
                      </div>
                      <span className="text-xs text-slate-400 flex-shrink-0 hidden sm:block">{task.due}</span>

                      {task.status === 'reviewed' && task.feedback ? (
                        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                          onClick={() => setExpandedFeedback(expandedFeedback === task.id ? null : task.id)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-600 hover:bg-teal-100 text-xs font-semibold transition-colors flex-shrink-0">
                          <MessageSquare size={12} />
                          Feedback
                          {expandedFeedback === task.id ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                        </motion.button>
                      ) : task.status !== 'reviewed' ? (
                        <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                          onClick={() => startEdit(task)}
                          className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors flex-shrink-0">
                          <Pencil size={13} />
                        </motion.button>
                      ) : null}
                    </div>

                    {/* Feedback panel for reviewed tasks */}
                    <AnimatePresence>
                      {task.status === 'reviewed' && task.feedback && expandedFeedback === task.id && (
                        <FeedbackPanel feedback={task.feedback} />
                      )}
                    </AnimatePresence>
                  </>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      <p className="mt-3 text-xs text-slate-400 text-center">
        Click a status badge to cycle · Reviewed tasks are locked · Click Feedback to view mentor notes
      </p>
      <div className="h-8" />
    </div>
  )
}
