import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PrivateRoute } from './components/PrivateRoute';
import { LayoutShell } from './components/LayoutShell';
import { Sidebar } from './components/Sidebar';
import LandingPage from './pages/LandingPage';

// Student pages
import StudentLogin from './pages/student/StudentLoginNew';
import StudentSignup from './pages/student/StudentSignup';
import StudentHome from './pages/student/StudentHome';
import StudentCourses from './pages/student/StudentCourses';
import StudentCourseDetail from './pages/student/StudentCourseDetail';
import StudentProgress from './pages/student/StudentProgress';
import StudentProfile from './pages/student/StudentProfile';
import BrowseCourses from './pages/student/BrowseCourses';

// Teacher pages
import TeacherLogin from './pages/teacher/TeacherLogin';
import TeacherHome from './pages/teacher/TeacherHome';
import TeacherCourses from './pages/teacher/TeacherCourses';
import TeacherStudents from './pages/teacher/TeacherStudents';
import TeacherAssessments from './pages/teacher/TeacherAssessments';
import TeacherSignup from './pages/teacher/TeacherSignup';

// Admin pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminHome from './pages/admin/AdminHome';
import AdminCourses from './pages/admin/AdminCourses';
import AdminTeachers from './pages/admin/AdminTeachers';
import AdminStudents from './pages/admin/AdminStudents';
import TeacherApplications from './pages/admin/TeacherApplications';
// Teacher apply page
import ApplyTeacher from './pages/teacher/ApplyTeacher';

function StudentLayout({ children }) {
  return (
    <LayoutShell sidebar={<Sidebar role="student" />}>{children}</LayoutShell>
  );
}

function TeacherLayout({ children }) {
  return (
    <LayoutShell sidebar={<Sidebar role="teacher" />}>{children}</LayoutShell>
  );
}

function AdminLayout({ children }) {
  return (
    <LayoutShell sidebar={<Sidebar role="admin" />}>{children}</LayoutShell>
  );
}

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <LayoutShell sidebar={null}>
            <LandingPage />
          </LayoutShell>
        }
      />

      {/* Student routes */}
      <Route
        path="/student/login"
        element={
          <LayoutShell sidebar={null}>
            <StudentLogin />
          </LayoutShell>
        }
      />
      <Route
        path="/student/signup"
        element={
          <LayoutShell sidebar={null}>
            <StudentSignup />
          </LayoutShell>
        }
      />
      <Route
        path="/student/home"
        element={
          <PrivateRoute>
            <StudentLayout>
              <StudentHome />
            </StudentLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/student/courses"
        element={
          <PrivateRoute>
            <StudentLayout>
              <StudentCourses />
            </StudentLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/student/browse"
        element={
          <PrivateRoute>
            <StudentLayout>
              <BrowseCourses />
            </StudentLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/student/courses/:courseId"
        element={
          <PrivateRoute>
            <StudentLayout>
              <StudentCourseDetail />
            </StudentLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/student/progress"
        element={
          <PrivateRoute>
            <StudentLayout>
              <StudentProgress />
            </StudentLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/student/profile"
        element={
          <PrivateRoute>
            <StudentLayout>
              <StudentProfile />
            </StudentLayout>
          </PrivateRoute>
        }
      />

      {/* Teacher routes */}
      <Route
        path="/teacher/login"
        element={
          <LayoutShell sidebar={null}>
            <TeacherLogin />
          </LayoutShell>
        }
      />
      <Route
        path="/teacher/home"
        element={
          <PrivateRoute>
            <TeacherLayout>
              <TeacherHome />
            </TeacherLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/teacher/signup"
        element={
          <LayoutShell sidebar={null}>
            <TeacherSignup />
          </LayoutShell>
        }
      />
      <Route
        path="/teacher/apply"
        element={
          <PrivateRoute>
            <TeacherLayout>
              <ApplyTeacher />
            </TeacherLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/teacher/courses"
        element={
          <PrivateRoute>
            <TeacherLayout>
              <TeacherCourses />
            </TeacherLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/teacher/students"
        element={
          <PrivateRoute>
            <TeacherLayout>
              <TeacherStudents />
            </TeacherLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/teacher/assessments"
        element={
          <PrivateRoute>
            <TeacherLayout>
              <TeacherAssessments />
            </TeacherLayout>
          </PrivateRoute>
        }
      />

      {/* Admin routes */}
      <Route
        path="/admin/login"
        element={
          <LayoutShell sidebar={null}>
            <AdminLogin />
          </LayoutShell>
        }
      />
      <Route
        path="/admin/home"
        element={
          <PrivateRoute>
            <AdminLayout>
              <AdminHome />
            </AdminLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/courses"
        element={
          <PrivateRoute>
            <AdminLayout>
              <AdminCourses />
            </AdminLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/teachers"
        element={
          <PrivateRoute>
            <AdminLayout>
              <AdminTeachers />
            </AdminLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/teacher-applications"
        element={
          <PrivateRoute>
            <AdminLayout>
              <TeacherApplications />
            </AdminLayout>
          </PrivateRoute>
        }
      />
      <Route
        path="/admin/students"
        element={
          <PrivateRoute>
            <AdminLayout>
              <AdminStudents />
            </AdminLayout>
          </PrivateRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}


