import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Layout'
import AdminLayout from './components/AdminLayout'
import RequireAuth from './components/RequireAuth'
import Dashboard from './pages/Dashboard'
import DailyEntry from './pages/DailyEntry'
import Tasks from './pages/Tasks'
import Feedback from './pages/Feedback'
import Login from './pages/Login'
import AdminDashboard from './pages/admin/AdminDashboard'
import MentorBoard from './pages/admin/MentorBoard'
import SubmissionReview from './pages/admin/SubmissionReview'
import StudentList from './pages/admin/StudentList'
import StudentDetails from './pages/admin/StudentDetails'
import Reports from './pages/admin/Reports'

export default function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '12px',
            background: '#fff',
            color: '#1e293b',
            boxShadow: '0 4px 24px rgba(22, 185, 232, 0.15)',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          },
          success: {
            iconTheme: { primary: '#22A44F', secondary: '#fff' },
          },
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Student routes */}
        <Route
          path="/"
          element={
            <RequireAuth role="student">
              <Layout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/login" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="daily-entry" element={<DailyEntry />} />
          <Route path="tasks" element={<Tasks />} />
          <Route path="feedback" element={<Feedback />} />
        </Route>

        {/* Admin routes */}
        <Route
          path="/admin"
          element={
            <RequireAuth role="admin">
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="mentor-board" element={<MentorBoard />} />
          <Route path="submissions" element={<SubmissionReview />} />
          <Route path="students" element={<StudentList />} />
          <Route path="students/:id" element={<StudentDetails />} />
          <Route path="reports" element={<Reports />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
