import bcryptjs from 'bcryptjs';

const { hashSync } = bcryptjs;
import type {
  ActivityFeedItem,
  AttendanceRecord,
  Batch,
  DailyEntry,
  MonthlyProgress,
  Student,
  Submission,
  Task,
} from '@packages/types';

let nextStudentId = 11;
let nextTaskId = 6;
let nextSubmissionId = 7;
let nextDailyEntryId = 3;

export interface AuthUserRecord {
  id: string;
  email: string;
  passwordHash: string;
  role: 'admin' | 'student';
  name: string;
  studentId?: string;
}

export const users: AuthUserRecord[] = [
  {
    id: 'u1',
    email: 'sarah@bistecglobal.com',
    passwordHash: hashSync('student123', 10),
    role: 'student',
    name: 'Sarah Johnson',
    studentId: 's1',
  },
  {
    id: 'u2',
    email: 'admin@bistecglobal.com',
    passwordHash: hashSync('admin123', 10),
    role: 'admin',
    name: 'Dr. A. Rahman',
  },
];

export const batches: Batch[] = [
  { id: 'batch-a', name: 'Batch A', label: 'Feb – Jul 2026', color: 'brand-blue' },
  { id: 'batch-b', name: 'Batch B', label: 'Mar – Aug 2026', color: 'brand-teal' },
];

export const students: Student[] = [
  { id: 's1', name: 'Sarah Johnson', initials: 'SJ', email: 'sarah@bistecglobal.com', batchId: 'batch-a', month: 2, attendanceRate: 94, completionRate: 88, avgScore: 91, status: 'active' },
  { id: 's2', name: 'Ahmed Khan', initials: 'AK', email: 'ahmed@bistecglobal.com', batchId: 'batch-a', month: 2, attendanceRate: 86, completionRate: 75, avgScore: 80, status: 'active' },
  { id: 's3', name: 'Priya Sharma', initials: 'PS', email: 'priya@bistecglobal.com', batchId: 'batch-a', month: 2, attendanceRate: 98, completionRate: 95, avgScore: 96, status: 'active' },
  { id: 's4', name: 'Liu Wei', initials: 'LW', email: 'liu@bistecglobal.com', batchId: 'batch-a', month: 2, attendanceRate: 80, completionRate: 70, avgScore: 74, status: 'active' },
  { id: 's5', name: 'Fatima Malik', initials: 'FM', email: 'fatima@bistecglobal.com', batchId: 'batch-a', month: 2, attendanceRate: 90, completionRate: 82, avgScore: 85, status: 'active' },
  { id: 's6', name: 'James Osei', initials: 'JO', email: 'james@bistecglobal.com', batchId: 'batch-b', month: 1, attendanceRate: 88, completionRate: 78, avgScore: 83, status: 'active' },
  { id: 's7', name: 'Mei Lin', initials: 'ML', email: 'mei@bistecglobal.com', batchId: 'batch-b', month: 1, attendanceRate: 96, completionRate: 90, avgScore: 93, status: 'active' },
  { id: 's8', name: 'Carlos Reyes', initials: 'CR', email: 'carlos@bistecglobal.com', batchId: 'batch-b', month: 1, attendanceRate: 82, completionRate: 68, avgScore: 72, status: 'active' },
  { id: 's9', name: 'Zara Ahmed', initials: 'ZA', email: 'zara@bistecglobal.com', batchId: 'batch-b', month: 1, attendanceRate: 92, completionRate: 85, avgScore: 88, status: 'active' },
  { id: 's10', name: 'Daniel Park', initials: 'DP', email: 'daniel@bistecglobal.com', batchId: 'batch-b', month: 1, attendanceRate: 78, completionRate: 65, avgScore: 70, status: 'active' },
];

export const tasks: Task[] = [
  { id: 't1', title: 'Research Report – Topic Analysis', description: 'Conduct a literature review on your assigned IRP topic and produce a structured research report.', maxScore: 100, weight: 20, countsToEval: true, dueDate: '2026-08-10', batchId: 'batch-a' },
  { id: 't2', title: 'Weekly Progress Presentation', description: 'Prepare and deliver a 10-minute progress update presentation to the cohort.', maxScore: 50, weight: 15, countsToEval: true, dueDate: '2026-08-07', batchId: 'batch-a' },
  { id: 't3', title: 'Code Review Exercise', description: 'Review the provided codebase, identify issues and submit a written review.', maxScore: 100, weight: 10, countsToEval: false, dueDate: '2026-08-14', batchId: 'batch-a' },
  { id: 't4', title: 'Daily Journal – Week 2', description: 'Maintain and submit daily learning journal entries for week 2.', maxScore: 20, weight: 5, countsToEval: false, dueDate: '2026-08-08', batchId: 'batch-b' },
  { id: 't5', title: 'System Design Document', description: 'Produce a high-level system design document for your IRP project.', maxScore: 100, weight: 25, countsToEval: true, dueDate: '2026-08-20', batchId: 'batch-b' },
];

export const submissions: Submission[] = [
  { id: 'sub1', studentId: 's1', taskId: 't1', submittedAt: '2026-08-03T16:32:00Z', status: 'pending', fileUrl: '#', content: 'Comprehensive analysis of React performance patterns including memoization, lazy loading, and virtual DOM diffing strategies...', score: null, feedback: '' },
  { id: 'sub2', studentId: 's2', taskId: 't2', submittedAt: '2026-08-03T18:15:00Z', status: 'pending', fileUrl: '#', content: 'Week 2 progress: Completed backend API design, implemented JWT auth, and started frontend integration. Slides attached.', score: null, feedback: '' },
  { id: 'sub3', studentId: 's3', taskId: 't1', submittedAt: '2026-08-04T09:01:00Z', status: 'pending', fileUrl: '#', content: 'Deep-dive into microservices architecture patterns, event sourcing, CQRS, and distributed tracing for the IRP system.', score: null, feedback: '' },
  { id: 'sub4', studentId: 's5', taskId: 't3', submittedAt: '2026-08-02T14:45:00Z', status: 'approved', fileUrl: null, content: null, score: 88, feedback: 'Great analysis. Missed a few edge cases but overall strong understanding.' },
  { id: 'sub5', studentId: 's6', taskId: 't4', submittedAt: '2026-08-01T17:00:00Z', status: 'approved', fileUrl: null, content: null, score: 19, feedback: 'Well written journal. Good reflection on daily learnings.' },
  { id: 'sub6', studentId: 's8', taskId: 't4', submittedAt: '2026-08-02T15:30:00Z', status: 'rejected', fileUrl: null, content: null, score: null, feedback: 'Missing entries for 3 days. Please resubmit with complete week coverage.' },
];

export const attendanceRecords: Record<string, AttendanceRecord[]> = {
  s1: [
    { date: '2026-08-01', status: 'present' }, { date: '2026-08-02', status: 'present' },
    { date: '2026-08-03', status: 'present' }, { date: '2026-08-04', status: 'present' },
    { date: '2026-07-31', status: 'late' }, { date: '2026-07-30', status: 'present' },
    { date: '2026-07-29', status: 'absent' }, { date: '2026-07-28', status: 'present' },
  ],
  s2: [
    { date: '2026-08-01', status: 'present' }, { date: '2026-08-02', status: 'absent' },
    { date: '2026-08-03', status: 'present' }, { date: '2026-08-04', status: 'late' },
    { date: '2026-07-31', status: 'present' }, { date: '2026-07-30', status: 'present' },
    { date: '2026-07-29', status: 'present' }, { date: '2026-07-28', status: 'absent' },
  ],
  s3: [
    { date: '2026-08-01', status: 'present' }, { date: '2026-08-02', status: 'present' },
    { date: '2026-08-03', status: 'present' }, { date: '2026-08-04', status: 'present' },
    { date: '2026-07-31', status: 'present' }, { date: '2026-07-30', status: 'present' },
    { date: '2026-07-29', status: 'present' }, { date: '2026-07-28', status: 'present' },
  ],
};

export const dailyEntries: Record<string, DailyEntry[]> = {
  s1: [
    { id: 'de1', studentId: 's1', date: '2026-08-10', content: 'Worked on the research report outline and met with my mentor to review sources.' },
  ],
  s2: [
    { id: 'de2', studentId: 's2', date: '2026-08-10', content: 'Finished the JWT auth flow and started wiring the frontend login page.' },
  ],
};

export const monthlyProgress: Record<string, MonthlyProgress[]> = {
  s1: [
    { month: 'M1', attendance: 90, taskScore: 85, completion: 80 },
    { month: 'M2', attendance: 94, taskScore: 91, completion: 88 },
  ],
  s2: [
    { month: 'M1', attendance: 82, taskScore: 75, completion: 70 },
    { month: 'M2', attendance: 86, taskScore: 80, completion: 75 },
  ],
  s3: [
    { month: 'M1', attendance: 96, taskScore: 94, completion: 92 },
    { month: 'M2', attendance: 98, taskScore: 96, completion: 95 },
  ],
};

export const activityFeed: ActivityFeedItem[] = [
  { id: 'a1', type: 'submission', studentName: 'Sarah Johnson', action: "submitted 'Research Report'", occurredAt: '2026-08-11T08:25:00Z' },
  { id: 'a2', type: 'submission', studentName: 'Priya Sharma', action: "submitted 'Research Report'", occurredAt: '2026-08-11T07:00:00Z' },
  { id: 'a3', type: 'attendance', studentName: 'Liu Wei', action: 'marked present (late)', occurredAt: '2026-08-11T06:00:00Z' },
  { id: 'a4', type: 'task', studentName: 'Ahmed Khan', action: "submitted 'Week 2 Presentation'", occurredAt: '2026-08-11T05:00:00Z' },
  { id: 'a5', type: 'daily', studentName: 'James Osei', action: 'logged daily entry', occurredAt: '2026-08-10T09:00:00Z' },
  { id: 'a6', type: 'submission', studentName: 'Zara Ahmed', action: 'completed Code Review Exercise', occurredAt: '2026-08-10T10:00:00Z' },
];

export function generateStudentId(): string {
  return `s${nextStudentId++}`;
}

export function generateTaskId(): string {
  return `t${nextTaskId++}`;
}

export function generateSubmissionId(): string {
  return `sub${nextSubmissionId++}`;
}

export function generateDailyEntryId(): string {
  return `de${nextDailyEntryId++}`;
}
