import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { listBatches, listStudents } from '@packages/client'
import clsx from 'clsx'
import { useApiData } from '../../lib/useApiData'
import { batchColorClasses } from '../../lib/uiColors'

export default function StudentList() {
  const navigate = useNavigate()
  const [filterBatch, setFilterBatch] = useState('')

  const { data } = useApiData(
    () => Promise.all([listStudents(), listBatches()]).then(([students, batches]) => ({ students, batches })),
    [],
  )
  const students = data?.students ?? []
  const batches = data?.batches ?? []

  const filtered = students.filter((s) => !filterBatch || s.batchId === filterBatch)

  return (
    <div className="p-6 lg:p-8 min-h-screen">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-xl font-bold text-slate-800 font-display">Students</h1>
        <p className="text-xs text-slate-400 mt-1">Click any student to view their full progress profile</p>
      </motion.div>

      {/* Batch filter */}
      <div className="flex gap-2 mb-5">
        {[{ id: '', name: 'All Batches' }, ...batches].map((b) => (
          <button
            key={b.id}
            onClick={() => setFilterBatch(b.id)}
            className={clsx(
              'text-sm font-medium px-4 py-2 rounded-xl border transition-all',
              filterBatch === b.id
                ? 'gradient-brand text-white border-transparent shadow-sm'
                : 'bg-white text-slate-500 border-slate-200 hover:border-brand-blue hover:text-brand-blue'
            )}
          >
            {b.name}
          </button>
        ))}
      </div>

      {/* Student list */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((s, i) => {
          const batch = batches.find((b) => b.id === s.batchId)
          const colors = batchColorClasses(batch?.color)
          return (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              whileHover={{ y: -2, boxShadow: '0 8px 24px rgba(22,185,232,0.12)' }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate(`/admin/students/${s.id}`)}
              className="bg-white rounded-2xl p-4 shadow-card border border-slate-100 cursor-pointer group flex items-center gap-3"
            >
              <div className="w-11 h-11 rounded-xl gradient-brand flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm">
                {s.initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-slate-800 truncate">{s.name}</p>
                <span className={clsx('text-[10px] font-bold px-2 py-0.5 rounded-full', colors.bg, colors.text)}>
                  {batch?.name}
                </span>
              </div>
              <ChevronRight size={16} className="text-slate-300 group-hover:text-brand-blue transition-colors flex-shrink-0" />
            </motion.div>
          )
        })}
      </div>

      <div className="h-6" />
    </div>
  )
}
