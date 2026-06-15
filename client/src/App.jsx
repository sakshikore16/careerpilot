import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './contexts/AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import SignupPage from './pages/auth/SignupPage';
import DashboardLayout from './components/layout/DashboardLayout';
import DashboardView from './pages/dashboard/DashboardView';
import TasksView from './pages/tasks/TasksView';
import PlacementTrackerView from './pages/placement/PlacementTrackerView';
import DsaTrackerView from './pages/dsa/DsaTrackerView';
import ResumeManagerView from './pages/resumes/ResumeManagerView';
import ProjectsView from './pages/projects/ProjectsView';
import InterviewPrepView from './pages/prep/InterviewPrepView';
import ProfilePage from './pages/profile/ProfilePage';
import Loader from './components/common/Loader';
import AnalyticsView from './pages/dashboard/AnalyticsView';
import AIMockInterviewView from './pages/ai/AIMockInterviewView';
import AICareerRoadmapView from './pages/ai/AICareerRoadmapView';

// Protected Route Guard Wrapper
const ProtectedRoute = ({ children }) => {
  const { token, loading } = useContext(AuthContext);

  if (loading) {
    return <Loader fullPage />;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Public Route Guard (prevents logged-in users from accessing auth screens)
const PublicRoute = ({ children }) => {
  const { token, loading } = useContext(AuthContext);

  if (loading) {
    return <Loader fullPage />;
  }

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Landing View */}
          <Route path="/" element={<LandingPage />} />

          {/* Guest Auth Screens */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/signup"
            element={
              <PublicRoute>
                <SignupPage />
              </PublicRoute>
            }
          />

          {/* Secure App Shell Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardView />} />
            <Route path="tasks" element={<TasksView />} />
            <Route path="tracker" element={<PlacementTrackerView />} />
            <Route path="dsa" element={<DsaTrackerView />} />
            <Route path="resumes" element={<ResumeManagerView />} />
            <Route path="analytics" element={<AnalyticsView />} />
            <Route path="projects" element={<ProjectsView />} />
            <Route path="prep" element={<InterviewPrepView />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="ai/resume" element={<Navigate to="/dashboard/resumes" replace />} />
            <Route path="ai/mock" element={<AIMockInterviewView />} />
            <Route path="ai/roadmap" element={<AICareerRoadmapView />} />
          </Route>

          {/* Fallback Catch-All */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
