import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import {
  CalendarCheck, Plus, CheckSquare, Square, ChevronDown,
  ClipboardList, UserCheck, Star, Trash2,
} from 'lucide-react'
import {
  createAttendance,
  createTask,
  deleteTask,
  listAttendance,
  listBatches,
  listStudents,
  listTasks,
  updateTask,
} from '@packages/client'
import type { AttendanceRecord, Task } from '@packages/client'
import clsx from 'clsx'
import { useApiData } from '../../lib/useApiData'
import { batchColorClasses } from '../../lib/uiColors'

const STATUS_STYLES = {
  present: 'bg-emerald-100 text-emerald-700',
  absent: 'bg-red-100 text-red-500',
  late: 'bg-amber-100 text-amber-600',
}

export default function MentorBoard() {
  const [selectedStudent, setSelectedStudent] = useState('')
  const [filterBatch, setFilterBatch] = useState('')
  const [activeTab, setActiveTab] = useState('attendance')
  const [attendanceDate, setAttendanceDate] = useState('2026-08-04')
  const [attendanceStatus, setAttendanceStatus] = useState<'present' | 'absent' | 'late'>('present')
  const [studentAttendance, setStudentAttendance] = useState<AttendanceRecord[]>([])

  const { data } = useApiData(() => Promise.all([listStudents(), listBatches()]).then(([students, batches]) => ({ students, batches })), [])
  const students = data?.students ?? []
  const batches = data?.batches ?? []

  const { data: taskData } = useApiData(() => listTasks(), [])
  const [tasks, setTasks] = useState<Task[]>([])
  useEffect(() => {
    if (taskData) setTasks(taskData)
  }, [taskData])

  const [showTaskForm, setShowTaskForm] = useState(false)
  const [taskForm, setTaskForm] = useState({ title: '', description: '', maxScore: 100, weight: 10, countsToEval: false, dueDate: '', batchId: 'batch-a' })

  const filteredStudents = students.filter((s) => !filterBatch || s.batchId === filterBatch)
  const student = students.find((s) => s.id === selectedStudent)

  useEffect(() => {
    if (!selectedStudent) {
      setStudentAttendance([])
      return
    }
    let cancelled = false
    listAttendance(selectedStudent).then((records) => {
      if (!cancelled) setStudentAttendance(records)
    })
    return () => {
      cancelled = true
    }
  }, [selectedStudent])

  const handleRecordAttendance = async () => {
    if (!selectedStudent || !student) return toast.error('Select a student first')
    const date = new Date(attendanceDate).toISOString().slice(0, 10)
    try {
      const record = await createAttendance(selectedStudent, { date, status: attendanceStatus })
      setStudentAttendance((prev) => [record, ...prev])
      toast.success(`Attendance recorded: ${student.name} — ${attendanceStatus}`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to record attendance')
    }
  }

  const handleCreateTask = async () => {
    if (!taskForm.title.trim()) return toast.error('Task title is required')
    try {
      const newTask = await createTask({
        ...taskForm,
        maxScore: Number(taskForm.maxScore),
        weight: Number(taskForm.weight),
      })
      setTasks((prev) => [newTask, ...prev])
      setTaskForm({ title: '', description: '', maxScore: 100, weight: 10, countsToEval: false, dueDate: '', batchId: 'batch-a' })
      setShowTaskForm(false)
      toast.success('Task created successfully!')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to create task')
    }
  }

  const handleDeleteTask = async (id: string) => {
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
      toast.success('Task removed')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to remove task')
    }
  }

  const toggleEval = async (id: string) => {
    const task = tasks.find((t) => t.id === id)
    if (!task) return
    try {
      const updated = await updateTask(id, { countsToEval: !task.countsToEval })
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update task')
    }
  }

  return (
    <div className="p-6 lg:p-8 min-h-screen">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mb-6">
        <h1 className="text-xl font-bold text-slate-800 font-display">Mentor Board</h1>
        <p className="text-xs text-slate-400 mt-1">Record attendance, manage tasks and track evaluations per student</p>
      </motion.div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative">
          <select
            value={filterBatch}
            onChange={(e) => { setFilterBatch(e.target.value); setSelectedStudent('') }}
            className="text-sm px-4 py-2.5 pr-8 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-brand-blue appearance-none cursor-pointer"
          >
            <option value="">All Batches</option>
            {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-3 text-slate-400 pointer-events-none" />
        </div>

        <div className="relative flex-1 min-w-[200px]">
          <select
            value={selectedStudent}
            onChange={(e) => setSelectedStudent(e.target.value)}
            className="w-full text-sm px-4 py-2.5 pr-8 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-brand-blue appearance-none cursor-pointer"
          >
            <option value="">Select a student…</option>
            {filteredStudents.map((s) => (
              <option key={s.id} value={s.id}>{s.name} ({batches.find((b) => b.id === s.batchId)?.name})</option>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-3 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 bg-slate-100 p-1 rounded-xl w-fit">
        {[
          { key: 'attendance', label: 'Attendance', icon: CalendarCheck },
          { key: 'tasks', label: 'Tasks', icon: ClipboardList },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={clsx(
              'flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg transition-all',
              activeTab === key ? 'bg-white text-brand-blue shadow-sm' : 'text-slate-500 hover:text-slate-700'
            )}
          >
            <Icon size={14} /> {label}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'attendance' && (
          <motion.div key="attendance" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid lg:grid-cols-2 gap-5">
            {/* Record form */}
            <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
              <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                <UserCheck size={15} className="text-brand-blue" /> Record Attendance
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Date</label>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => setAttendanceDate(e.target.value)}
                    className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5">Status</label>
                  <div className="flex gap-2">
                    {(['present', 'absent', 'late'] as const).map((s) => (
                      <button
                        key={s}
                        onClick={() => setAttendanceStatus(s)}
                        className={clsx(
                          'flex-1 text-xs font-semibold py-2 rounded-xl border transition-all capitalize',
                          attendanceStatus === s
                            ? s === 'present' ? 'bg-emerald-500 text-white border-emerald-500'
                              : s === 'absent' ? 'bg-red-500 text-white border-red-500'
                              : 'bg-amber-500 text-white border-amber-500'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <motion.button
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleRecordAttendance}
                  className="w-full py-2.5 gradient-brand text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-glow transition-all"
                >
                  Save Attendance
                </motion.button>
              </div>
            </div>

            {/* Attendance log */}
            <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
              <h2 className="text-sm font-bold text-slate-800 mb-4">
                {student ? `${student.name}'s Attendance` : 'Attendance Log'}
              </h2>
              {studentAttendance.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-sm">
                  {selectedStudent ? 'No records yet' : 'Select a student to view records'}
                </div>
              ) : (
                <div className="space-y-2">
                  {studentAttendance.map((r, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50">
                      <span className="text-xs font-medium text-slate-600">{r.date}</span>
                      <span className={clsx('text-[10px] font-bold px-2.5 py-1 rounded-full capitalize', STATUS_STYLES[r.status])}>
                        {r.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === 'tasks' && (
          <motion.div key="tasks" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <div className="flex items-center justify-between mb-4">
              <p className="text-xs text-slate-500">{tasks.length} tasks across all batches</p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setShowTaskForm((v) => !v)}
                className="flex items-center gap-2 text-sm font-semibold px-4 py-2 gradient-brand text-white rounded-xl shadow-sm"
              >
                <Plus size={14} /> {showTaskForm ? 'Cancel' : 'New Task'}
              </motion.button>
            </div>

            <AnimatePresence>
              {showTaskForm && (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="bg-white rounded-2xl p-5 shadow-card border border-brand-blue/20 mb-4"
                >
                  <h2 className="text-sm font-bold text-slate-800 mb-4">Create New Task</h2>
                  <div className="grid sm:grid-cols-2 gap-3 mb-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Title</label>
                      <input
                        value={taskForm.title}
                        onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))}
                        placeholder="Task title…"
                        className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Description</label>
                      <textarea
                        value={taskForm.description}
                        onChange={(e) => setTaskForm((p) => ({ ...p, description: e.target.value }))}
                        rows={2}
                        placeholder="Task description…"
                        className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue resize-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Max Score</label>
                      <input
                        type="number"
                        value={taskForm.maxScore}
                        onChange={(e) => setTaskForm((p) => ({ ...p, maxScore: Number(e.target.value) }))}
                        className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Weight (%)</label>
                      <input
                        type="number"
                        value={taskForm.weight}
                        onChange={(e) => setTaskForm((p) => ({ ...p, weight: Number(e.target.value) }))}
                        className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Due Date</label>
                      <input
                        type="date"
                        value={taskForm.dueDate}
                        onChange={(e) => setTaskForm((p) => ({ ...p, dueDate: e.target.value }))}
                        className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-brand-blue"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Batch</label>
                      <select
                        value={taskForm.batchId}
                        onChange={(e) => setTaskForm((p) => ({ ...p, batchId: e.target.value }))}
                        className="w-full text-sm px-4 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-brand-blue"
                      >
                        {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={() => setTaskForm((p) => ({ ...p, countsToEval: !p.countsToEval }))}
                    className="flex items-center gap-2 text-sm font-medium text-slate-600 mb-4 hover:text-brand-blue transition-colors"
                  >
                    {taskForm.countsToEval ? <CheckSquare size={15} className="text-brand-blue" /> : <Square size={15} className="text-slate-400" />}
                    Counts toward final evaluation
                  </button>
                  <motion.button
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleCreateTask}
                    className="w-full py-2.5 gradient-brand text-white text-sm font-semibold rounded-xl"
                  >
                    Create Task
                  </motion.button>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="space-y-3">
              {tasks.map((task) => {
                const batch = batches.find((b) => b.id === task.batchId)
                const colors = batchColorClasses(batch?.color)
                return (
                  <motion.div
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-2xl p-4 shadow-card border border-slate-100"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <h3 className="text-sm font-bold text-slate-800">{task.title}</h3>
                          {task.countsToEval && (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-brand-bg-blue text-brand-blue px-2 py-0.5 rounded-full">
                              <Star size={9} /> Evaluation
                            </span>
                          )}
                          <span className={clsx('text-[10px] font-bold px-2 py-0.5 rounded-full', colors.bg, colors.text)}>
                            {batch?.name}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mb-2 leading-relaxed line-clamp-1">{task.description}</p>
                        <div className="flex items-center gap-3 text-[10px] text-slate-400">
                          <span>Max: <strong className="text-slate-600">{task.maxScore} pts</strong></span>
                          <span>Weight: <strong className="text-slate-600">{task.weight}%</strong></span>
                          {task.dueDate && <span>Due: <strong className="text-slate-600">{task.dueDate}</strong></span>}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => toggleEval(task.id)}
                          title="Toggle evaluation"
                          className="p-1.5 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                          {task.countsToEval
                            ? <CheckSquare size={15} className="text-brand-blue" />
                            : <Square size={15} className="text-slate-300" />}
                        </button>
                        <button
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          <Trash2 size={15} className="text-red-400" />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="h-6" />
    </div>
  )
}
