import { useState } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { FileBarChart2, Download, FileText, ChevronDown, Loader2 } from 'lucide-react'
import {
  listAttendance,
  listBatches,
  listStudents,
  listSubmissions,
  listTasks,
} from '@packages/client'
import type { Batch, Student, Submission, Task } from '@packages/client'
import clsx from 'clsx'
import { useApiData } from '../../lib/useApiData'
import { batchColorClasses } from '../../lib/uiColors'

const REPORT_TYPES = [
  { id: 'monthly', label: 'Monthly Report', desc: 'Current month summary — attendance, tasks, scores', icon: '📅', months: 1 },
  { id: 'quarterly', label: '3-Month Report', desc: 'Quarterly progress — trends and milestone review', icon: '📊', months: 3 },
  { id: 'full', label: '6-Month Full Report', desc: 'Complete IRP journey — full evaluation and outcomes', icon: '📋', months: 6 },
]

interface ReportContext {
  batches: Batch[]
  tasks: Task[]
  submissions: Submission[]
}

function generatePDF(student: Student, reportType: string, context: ReportContext) {
  return new Promise<void>((resolve) => {
    setTimeout(async () => {
      const { jsPDF } = await import('jspdf')
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const batch = context.batches.find((b) => b.id === student.batchId)
      const studentSubs = context.submissions.filter((s) => s.studentId === student.id && s.status === 'approved')
      const attendance = await listAttendance(student.id).catch(() => [])
      const presentDays = attendance.filter((r) => r.status === 'present').length
      const totalDays = attendance.length

      const brandBlue = [22, 185, 232] as const
      const brandTeal = [0, 191, 179] as const
      const navy = [6, 59, 94] as const

      // Header gradient band
      doc.setFillColor(...navy)
      doc.rect(0, 0, 210, 38, 'F')

      // Header text
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(18)
      doc.setFont('helvetica', 'bold')
      doc.text('BISTEC Hearts Academy', 14, 15)
      doc.setFontSize(11)
      doc.setFont('helvetica', 'normal')
      doc.text('IRP Internship Progress Report', 14, 23)
      doc.setFontSize(9)
      doc.text(`Report type: ${reportType} · Generated: August 4, 2026`, 14, 31)

      // Student info box
      doc.setFillColor(234, 247, 253)
      doc.roundedRect(14, 45, 182, 35, 4, 4, 'F')
      doc.setTextColor(...navy)
      doc.setFontSize(13)
      doc.setFont('helvetica', 'bold')
      doc.text(student.name, 22, 56)
      doc.setFontSize(9)
      doc.setFont('helvetica', 'normal')
      doc.setTextColor(80, 100, 120)
      doc.text(`Email: ${student.email}`, 22, 63)
      doc.text(`Batch: ${batch?.name} (${batch?.label})`, 22, 69)
      doc.text(`IRP Month: ${student.month} of 6`, 22, 75)

      // Metrics title
      doc.setTextColor(...navy)
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.text('Performance Summary', 14, 92)

      // Metric boxes
      const metrics = [
        { label: 'Avg Score', value: `${student.avgScore}%` },
        { label: 'Attendance', value: `${student.attendanceRate}%` },
        { label: 'Completion', value: `${student.completionRate}%` },
        { label: 'Days Present', value: `${presentDays}/${totalDays}` },
      ]
      metrics.forEach((m, i) => {
        const x = 14 + i * 46.5
        doc.setFillColor(240, 253, 251)
        doc.roundedRect(x, 96, 44, 22, 3, 3, 'F')
        doc.setTextColor(...brandBlue)
        doc.setFontSize(14)
        doc.setFont('helvetica', 'bold')
        doc.text(m.value, x + 22, 106, { align: 'center' })
        doc.setTextColor(100, 120, 140)
        doc.setFontSize(7)
        doc.setFont('helvetica', 'normal')
        doc.text(m.label, x + 22, 113, { align: 'center' })
      })

      // Tasks section
      doc.setTextColor(...navy)
      doc.setFontSize(11)
      doc.setFont('helvetica', 'bold')
      doc.text('Task Submissions', 14, 132)

      const batchTasks = context.tasks.filter((t) => t.batchId === student.batchId)
      let y = 138
      if (batchTasks.length === 0) {
        doc.setFont('helvetica', 'normal')
        doc.setFontSize(9)
        doc.setTextColor(120, 140, 160)
        doc.text('No tasks assigned yet.', 14, y)
        y += 10
      } else {
        doc.setFillColor(...brandBlue)
        doc.rect(14, y, 182, 7, 'F')
        doc.setTextColor(255, 255, 255)
        doc.setFontSize(8)
        doc.setFont('helvetica', 'bold')
        doc.text('Task', 16, y + 5)
        doc.text('Max', 130, y + 5)
        doc.text('Score', 155, y + 5)
        doc.text('Status', 175, y + 5)
        y += 9

        batchTasks.forEach((task, idx) => {
          const sub = studentSubs.find((s) => s.taskId === task.id)
          doc.setFillColor(idx % 2 === 0 ? 248 : 255, idx % 2 === 0 ? 250 : 255, idx % 2 === 0 ? 252 : 255)
          doc.rect(14, y, 182, 8, 'F')
          doc.setTextColor(40, 60, 80)
          doc.setFont('helvetica', 'normal')
          doc.setFontSize(8)
          const title = task.title.length > 45 ? task.title.substring(0, 42) + '…' : task.title
          doc.text(title, 16, y + 5.5)
          doc.text(`${task.maxScore}`, 130, y + 5.5)
          doc.text(sub ? `${sub.score}` : '—', 155, y + 5.5)
          const status = sub ? 'Approved' : 'Pending'
          doc.setTextColor(sub ? 34 : 100, sub ? 164 : 100, sub ? 79 : 100)
          doc.text(status, 175, y + 5.5)
          y += 8
        })
        y += 6
      }

      // Attendance log
      if (attendance.length > 0) {
        doc.setTextColor(...navy)
        doc.setFontSize(11)
        doc.setFont('helvetica', 'bold')
        doc.text('Attendance Log', 14, y + 6)
        y += 12
        attendance.slice(0, 8).forEach((r, idx) => {
          doc.setFillColor(idx % 2 === 0 ? 248 : 255, idx % 2 === 0 ? 250 : 255, idx % 2 === 0 ? 252 : 255)
          doc.rect(14, y, 80, 7, 'F')
          doc.setTextColor(40, 60, 80)
          doc.setFont('helvetica', 'normal')
          doc.setFontSize(8)
          doc.text(r.date, 16, y + 5)
          const clrs: Record<string, readonly [number, number, number]> = {
            present: [34, 164, 79],
            absent: [220, 50, 50],
            late: [200, 130, 0],
          }
          doc.setTextColor(...(clrs[r.status] ?? [100, 100, 100]))
          doc.text(r.status.charAt(0).toUpperCase() + r.status.slice(1), 55, y + 5)
          y += 7
        })
      }

      // Footer
      doc.setFillColor(...navy)
      doc.rect(0, 280, 210, 17, 'F')
      doc.setTextColor(180, 200, 220)
      doc.setFontSize(8)
      doc.setFont('helvetica', 'normal')
      doc.text('BISTEC Hearts Academy · IRP System · Confidential', 105, 290, { align: 'center' })

      doc.save(`IRP_${reportType.replace(/\s+/g, '_')}_${student.name.replace(/\s+/g, '_')}.pdf`)
      resolve()
    }, 1200)
  })
}

export default function Reports() {
  const [selectedStudent, setSelectedStudent] = useState('all')
  const [selectedBatch, setSelectedBatch] = useState('')
  const [generating, setGenerating] = useState<string | null>(null)

  const { data } = useApiData(
    () =>
      Promise.all([listStudents(), listBatches(), listTasks(), listSubmissions()]).then(
        ([students, batches, tasks, submissions]) => ({ students, batches, tasks, submissions }),
      ),
    [],
  )
  const students = data?.students ?? []
  const batches = data?.batches ?? []
  const tasks = data?.tasks ?? []
  const submissions = data?.submissions ?? []

  const filteredStudents = students.filter((s) => !selectedBatch || s.batchId === selectedBatch)

  const handleGenerate = async (reportType: (typeof REPORT_TYPES)[number]) => {
    const studentsToReport =
      selectedStudent === 'all' ? filteredStudents : students.filter((s) => s.id === selectedStudent)
    if (studentsToReport.length === 0) return toast.error('No students selected')
    setGenerating(reportType.id)
    try {
      for (const student of studentsToReport) {
        await generatePDF(student, reportType.label, { batches, tasks, submissions })
      }
      toast.success(`${reportType.label} downloaded!`)
    } catch (e) {
      toast.error('Failed to generate report')
    }
    setGenerating(null)
  }

  return (
    <div className="p-6 lg:p-8 min-h-screen">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl font-bold text-slate-800 font-display">Reports</h1>
        <p className="text-xs text-slate-400 mt-1">Generate and download PDF progress reports for interns</p>
      </motion.div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100 mb-6">
        <h2 className="text-sm font-bold text-slate-700 mb-3">Report Scope</h2>
        <div className="flex flex-wrap gap-3">
          <div className="relative">
            <select
              value={selectedBatch}
              onChange={(e) => { setSelectedBatch(e.target.value); setSelectedStudent('all') }}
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
              <option value="all">All Students ({filteredStudents.length})</option>
              {filteredStudents.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <ChevronDown size={14} className="absolute right-2.5 top-3 text-slate-400 pointer-events-none" />
          </div>
        </div>
        <p className="text-xs text-slate-400 mt-2">
          {selectedStudent === 'all'
            ? `Will generate ${filteredStudents.length} individual report${filteredStudents.length !== 1 ? 's' : ''}`
            : `Will generate 1 report for ${students.find((s) => s.id === selectedStudent)?.name}`}
        </p>
      </div>

      {/* Report cards */}
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        {REPORT_TYPES.map((rtype, i) => (
          <motion.div
            key={rtype.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ y: -3, boxShadow: '0 8px 24px rgba(22,185,232,0.12)' }}
            className="bg-white rounded-2xl p-5 shadow-card border border-slate-100"
          >
            <div className="text-3xl mb-3">{rtype.icon}</div>
            <h3 className="text-sm font-bold text-slate-800 mb-1">{rtype.label}</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">{rtype.desc}</p>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              disabled={generating !== null}
              onClick={() => handleGenerate(rtype)}
              className={clsx(
                'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all',
                generating === rtype.id
                  ? 'bg-slate-100 text-slate-400 cursor-wait'
                  : 'gradient-brand text-white shadow-sm hover:shadow-glow'
              )}
            >
              {generating === rtype.id ? (
                <><Loader2 size={14} className="animate-spin" /> Generating…</>
              ) : (
                <><Download size={14} /> Download PDF</>
              )}
            </motion.button>
          </motion.div>
        ))}
      </div>

      {/* Preview table */}
      <div className="bg-white rounded-2xl p-5 shadow-card border border-slate-100">
        <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
          <FileText size={14} className="text-brand-blue" /> Student Overview
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-100">
                {['Student', 'Batch', 'Month', 'Avg Score', 'Attendance', 'Completion'].map((h) => (
                  <th key={h} className="text-left text-[10px] font-bold text-slate-400 uppercase tracking-wide pb-2 pr-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((s) => {
                const batch = batches.find((b) => b.id === s.batchId)
                const colors = batchColorClasses(batch?.color)
                return (
                  <tr key={s.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 pr-4 font-semibold text-slate-700">{s.name}</td>
                    <td className="py-2.5 pr-4">
                      <span className={clsx('font-bold text-[10px] px-2 py-0.5 rounded-full', colors.bg, colors.text)}>
                        {batch?.name}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 text-slate-500">M{s.month}</td>
                    <td className="py-2.5 pr-4 font-bold text-brand-blue">{s.avgScore}%</td>
                    <td className="py-2.5 pr-4 font-bold text-brand-teal">{s.attendanceRate}%</td>
                    <td className="py-2.5 pr-4">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 w-16 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full rounded-full gradient-brand" style={{ width: `${s.completionRate}%` }} />
                        </div>
                        <span className="font-bold text-emerald-600">{s.completionRate}%</span>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="h-6" />
    </div>
  )
}
