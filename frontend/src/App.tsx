import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { useEffect } from 'react';

// Public Pages
import Landing from './pages/public/Landing';
import HowItWorks from './pages/public/HowItWorks';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';

// Candidate Pages
import CandidateDashboard from './pages/candidate/Dashboard';
import StartInterview from './pages/candidate/StartInterview';
import InterviewSession from './pages/candidate/InterviewSession';
import InterviewSummary from './pages/candidate/InterviewSummary';
import InterviewHistory from './pages/candidate/InterviewHistory';
import CandidateProfile from './pages/candidate/Profile';

// Interviewer Pages
import InterviewerDashboard from './pages/interviewer/Dashboard';
import InterviewReview from './pages/interviewer/InterviewReview';
import FeedbackSubmission from './pages/interviewer/FeedbackSubmission';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import UserManagement from './pages/admin/UserManagement';
import TemplateManagement from './pages/admin/TemplateManagement';
import InterviewAssignment from './pages/admin/InterviewAssignment';

import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  const { user, checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/how-it-works" element={<HowItWorks />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* Protected Routes */}
        <Route
          path="/candidate/*"
          element={
            <ProtectedRoute allowedRoles={['CANDIDATE', 'ADMIN']}>
              <Layout>
                <Routes>
                  <Route path="dashboard" element={<CandidateDashboard />} />
                  <Route path="start-interview" element={<StartInterview />} />
                  <Route path="interview/:id" element={<InterviewSession />} />
                  <Route path="interview/:id/summary" element={<InterviewSummary />} />
                  <Route path="history" element={<InterviewHistory />} />
                  <Route path="profile" element={<CandidateProfile />} />
                  <Route path="*" element={<Navigate to="/candidate/dashboard" replace />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/interviewer/*"
          element={
            <ProtectedRoute allowedRoles={['INTERVIEWER', 'ADMIN']}>
              <Layout>
                <Routes>
                  <Route path="dashboard" element={<InterviewerDashboard />} />
                  <Route path="review/:id" element={<InterviewReview />} />
                  <Route path="feedback/:id" element={<FeedbackSubmission />} />
                  <Route path="*" element={<Navigate to="/interviewer/dashboard" replace />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <Layout>
                <Routes>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="users" element={<UserManagement />} />
                  <Route path="templates" element={<TemplateManagement />} />
                  <Route path="assignments" element={<InterviewAssignment />} />
                  <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Redirect based on role */}
        <Route
          path="/dashboard"
          element={
            user ? (
              user.role === 'ADMIN' ? (
                <Navigate to="/admin/dashboard" replace />
              ) : user.role === 'INTERVIEWER' ? (
                <Navigate to="/interviewer/dashboard" replace />
              ) : (
                <Navigate to="/candidate/dashboard" replace />
              )
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

