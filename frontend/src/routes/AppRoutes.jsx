import { Routes, Route, Navigate } from 'react-router-dom';
import { ROLES } from '../constants/roles';
import MainLayout from '../components/layout/MainLayout';
import ProtectedRoute from './ProtectedRoute';
import RoleBasedRoute from './RoleBasedRoute';
import LoginPage from '../pages/auth/LoginPage';
import UnauthorizedPage from '../pages/UnauthorizedPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import UsersPage from '../pages/users/UsersPage';
import TeachersPage from '../pages/teachers/TeachersPage';
import StudentsPage from '../pages/students/StudentsPage';
import ClassesPage from '../pages/classes/ClassesPage';
import EnrollmentsPage from '../pages/enrollments/EnrollmentsPage';
import SubjectsPage from '../pages/subjects/SubjectsPage';
import SchedulesPage from '../pages/schedules/SchedulesPage';
import ExamsPage from '../pages/exams/ExamsPage';
import GradesPage from '../pages/grades/GradesPage';
import AttendancePage from '../pages/attendance/AttendancePage';
import NotFoundPage from '../pages/NotFoundPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<MainLayout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          <Route element={<RoleBasedRoute allowedRoles={[ROLES.ADMIN]} />}>
            <Route path="/users" element={<UsersPage />} />
            <Route path="/teachers" element={<TeachersPage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/classes" element={<ClassesPage />} />
            <Route path="/enrollments" element={<EnrollmentsPage />} />
            <Route path="/subjects" element={<SubjectsPage />} />
            <Route path="/schedules" element={<SchedulesPage />} />
            <Route path="/exams" element={<ExamsPage />} />
          </Route>

          <Route element={<RoleBasedRoute allowedRoles={[ROLES.TEACHER]} />}>
            <Route path="/grades" element={<GradesPage />} />
            <Route path="/attendance" element={<AttendancePage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
