import { useState } from 'react'
import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  Clock, Calendar, Lightbulb, ClipboardList,
  Plus, X, CheckCircle2, Send, Check,
  type LucideIcon,
} from 'lucide-react'
import clsx from 'clsx'

const ASSIGNED_TASKS = [
  { id: 3, title: 'Write unit tests' },
  { id: 5, title: 'Create CI/CD pipeline' },
  { id: 6, title: 'Implement dashboard UI' },
]

const SCHEDULED_MEETINGS = [
  'Team Standup',
  'Mentor Check-in',
  'IRP Progress Review',
  'Code Review Session',
  'Sprint Planning',
]

interface SectionProps {
  icon: LucideIcon
  iconBg: string
  title: string
  children: ReactNode
  delay?: number
}

function Section({ icon: Icon, iconBg, title, children, delay = 0 }: SectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.45, ease: 'easeOut' }}
      className="bg-white rounded-2xl p-5 shadow-card border border-slate-100"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2 rounded-xl ${iconBg}`}>
          <Icon size={16} className="text-white" />
        </div>
        <h2 className="text-sm font-bold text-slate-800">{title}</h2>
      </div>
      {children}
    </motion.div>
  )
}

export default function DailyEntry() {
  const [hours, setHours] = useState('')
  const [meetings, setMeetings] = useState<string[]>([])
  const [customMeeting, setCustomMeeting] = useState('')
  const [contributionText, setContributionText] = useState('')
  const [selectedTask, setSelectedTask] = useState('')
  const [taskNotes, setTaskNotes] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const toggleMeeting = (m: string) =>
    setMeetings((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]))

  const addCustomMeeting = () => {
    const val = customMeeting.trim()
    if (!val) return
    if (!meetings.includes(val)) setMeetings((prev) => [...prev, val])
    setCustomMeeting('')
  }

  const handleSubmit = async () => {
    if (!hours || isNaN(Number(hours)) || Number(hours) <= 0) {
      return toast.error('Please enter valid hours worked.')
    }
    setSubmitting(true)
    await new Promise((r) => setTimeout(r, 1200))
    setSubmitting(false)
    setSubmitted(true)
    toast.success('Daily entry submitted! Great work today 🎉', { duration: 4000 })
  }

  return (
    <div className="p-6 lg:p-8">
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold text-slate-800 font-display">Daily Entry</h1>
        <p className="text-sm text-slate-400 mt-0.5">Monday, August 4, 2026</p>
      </motion.div>

      <div className="space-y-4">

        {/* Hours Worked */}
        <Section icon={Clock} iconBg="bg-amber-400" title="Hours Worked Today" delay={0.05}>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min="0"
              max="24"
              step="0.5"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              placeholder="e.g. 7.5"
              className="w-32 text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 transition-all placeholder:text-slate-300"
            />
            <span className="text-sm text-slate-500">hours</span>
            {hours && !isNaN(Number(hours)) && Number(hours) > 0 && (
              <span className="text-xs text-brand-teal font-semibold">
                {Number(hours) < 4 ? 'Good start! 💪' : Number(hours) < 8 ? "You're on a roll! 🚀" : 'Incredible! 🏆'}
              </span>
            )}
          </div>
        </Section>

        {/* Meetings Attended */}
        <Section icon={Calendar} iconBg="bg-brand-blue" title="Meetings Attended" delay={0.1}>
          <div className="flex flex-wrap gap-2 mb-3">
            {SCHEDULED_MEETINGS.map((m) => {
              const active = meetings.includes(m)
              return (
                <motion.button key={m} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
                  onClick={() => toggleMeeting(m)}
                  className={clsx(
                    'flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all',
                    active ? 'bg-brand-blue text-white border-brand-blue shadow-sm' : 'bg-white text-slate-600 border-slate-200 hover:border-brand-blue/40'
                  )}>
                  {active ? <CheckCircle2 size={13} /> : <div className="w-3 h-3 rounded-full border-2 border-slate-300" />}
                  {m}
                </motion.button>
              )
            })}
          </div>
          <div className="flex gap-2">
            <input type="text" value={customMeeting}
              onChange={(e) => setCustomMeeting(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCustomMeeting()}
              placeholder="Add another meeting…"
              className="flex-1 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 transition-all placeholder:text-slate-300" />
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={addCustomMeeting}
              className="px-3 py-2 gradient-brand text-white text-xs font-medium rounded-xl">
              <Plus size={14} />
            </motion.button>
          </div>
          {meetings.length > 0 && (
            <p className="mt-2 text-xs text-brand-teal font-medium">✓ {meetings.length} meeting{meetings.length > 1 ? 's' : ''} logged</p>
          )}
        </Section>

        {/* Contributions */}
        <Section icon={Lightbulb} iconBg="bg-violet-500" title="Contributions" delay={0.15}>
          <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
            What did you contribute today?
          </label>
          <textarea
            value={contributionText}
            onChange={(e) => setContributionText(e.target.value)}
            rows={4}
            placeholder="Describe what you worked on, built, learned, or improved…"
            className="w-full text-sm px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 resize-none transition-all placeholder:text-slate-300 leading-relaxed"
          />
          <div className="flex justify-end mt-1">
            <span className={`text-xs ${contributionText.length > 400 ? 'text-red-400' : 'text-slate-300'}`}>
              {contributionText.length}/500
            </span>
          </div>
        </Section>


        {/* Task Submission */}
        <Section icon={ClipboardList} iconBg="bg-brand-teal" title="Submit a Task" delay={0.2}>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Select Task
              </label>
              <div className="relative">
                <select
                  value={selectedTask}
                  onChange={(e) => setSelectedTask(e.target.value)}
                  className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/10 appearance-none bg-white transition-all text-slate-700 cursor-pointer"
                >
                  <option value="">Choose a task to submit…</option>
                  {ASSIGNED_TASKS.map((t) => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
                <Check size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
                Progress Notes
              </label>
              <textarea
                value={taskNotes}
                onChange={(e) => setTaskNotes(e.target.value)}
                rows={3}
                placeholder="Describe what you completed, any blockers, and next steps…"
                className="w-full text-sm px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-teal focus:ring-2 focus:ring-brand-teal/10 resize-none transition-all placeholder:text-slate-300 leading-relaxed"
              />
            </div>
            {selectedTask && (
              <p className="text-xs text-brand-teal font-medium">✓ Task will be marked as "Waiting for Review" on submit</p>
            )}
          </div>
        </Section>

      </div>

      {/* Submit button at the bottom of all forms */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
        className="mt-6 flex justify-end"
      >
        <motion.button
          whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          disabled={submitting || submitted}
          onClick={handleSubmit}
          className={clsx(
            'flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white transition-all shadow-sm',
            submitted ? 'bg-emerald-500' : 'gradient-brand hover:shadow-glow'
          )}
        >
          {submitting ? (
            <>
              <motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full" />
              Submitting…
            </>
          ) : submitted ? (
            <><Check size={15} /> Submitted!</>
          ) : (
            <><Send size={15} /> Submit Entry</>
          )}
        </motion.button>
      </motion.div>
    </div>
  )
}
