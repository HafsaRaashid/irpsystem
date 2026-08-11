import { motion } from 'framer-motion'
import { MessageSquare } from 'lucide-react'

const ALL_FEEDBACK = [
  {
    id: 1,
    mentor: 'Dr. M. Rahman',
    initials: 'MR',
    subject: 'Week 3 Review',
    date: '2 days ago',
    rating: 4,
    note: "Excellent progress on your deliverables! Your attention to detail in the documentation has been outstanding. Keep pushing — you're building great momentum! Focus on improving your presentation skills for the next review.",
  },
  {
    id: 2,
    mentor: 'Dr. M. Rahman',
    initials: 'MR',
    subject: 'Week 2 Review',
    date: '1 week ago',
    rating: 3,
    note: "Good effort this week. The API design is solid but needs more error handling. Make sure to document your endpoints and test edge cases before the next submission.",
  },
  {
    id: 3,
    mentor: 'Dr. M. Rahman',
    initials: 'MR',
    subject: 'Week 1 Review',
    date: '2 weeks ago',
    rating: 4,
    note: "Strong start! You've set up a clean project structure and your initial commits show good practices. Keep the momentum and don't forget to update your daily logs consistently.",
  },
]

export default function Feedback() {
  return (
    <div className="p-6 lg:p-8 min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h1 className="text-2xl font-bold text-slate-800 font-display">Feedback</h1>
          <p className="text-sm text-slate-400 mt-0.5">All mentor feedback for your IRP</p>
        </div>
        <div className="p-2.5 rounded-xl bg-brand-bg-teal">
          <MessageSquare size={18} className="text-brand-teal" />
        </div>
      </motion.div>

      <div className="space-y-4">
        {ALL_FEEDBACK.map((fb, i) => (
          <motion.div
            key={fb.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.45, ease: 'easeOut' }}
            className="bg-white rounded-2xl p-5 shadow-card border border-slate-100"
          >
            <div className="flex items-center gap-3 mb-3">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-11 h-11 rounded-full gradient-brand flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm"
              >
                {fb.initials}
              </motion.div>
              <div className="flex-1">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-800">{fb.mentor}</p>
                    <p className="text-xs text-slate-400">{fb.subject} · {fb.date}</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative bg-gradient-to-br from-sky-50 via-white to-teal-50 rounded-xl p-4 border border-sky-100">
              <span className="absolute top-1.5 left-3 text-3xl leading-none text-brand-blue/20 font-serif select-none">"</span>
              <p className="text-sm text-slate-600 leading-relaxed pl-4 pt-2.5 italic">{fb.note}</p>
              <span className="absolute bottom-1.5 right-3 text-3xl leading-none text-brand-blue/20 font-serif select-none rotate-180">"</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="h-8" />
    </div>
  )
}
