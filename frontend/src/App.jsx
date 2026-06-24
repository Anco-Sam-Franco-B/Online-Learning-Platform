import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import AOS from 'aos';
import 'aos/dist/aos.css';
import useAuthStore from './store/authStore';
import useUIStore from './store/uiStore';
import AppLayout from './components/layout/AppLayout';
import AuthLayout from './components/layout/AuthLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import RoleGuard from './components/common/RoleGuard';

import Landing from './pages/public/Landing';
import Login from './pages/public/Login';
import Register from './pages/public/Register';
import ForgotPassword from './pages/public/ForgotPassword';
import ResetPassword from './pages/public/ResetPassword';
import CourseCatalog from './pages/public/CourseCatalog';
import CourseDetail from './pages/public/CourseDetail';
import NotFound from './pages/public/NotFound';

import AdminDashboard from './pages/admin/AdminDashboard';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import StudentDashboard from './pages/student/StudentDashboard';
import ParentDashboard from './pages/parent/ParentDashboard';

import CourseList from './pages/shared/CourseList';
import CourseForm from './pages/shared/CourseForm';
import CourseManage from './pages/shared/CourseManage';
import UserList from './pages/shared/UserList';
import Messages from './pages/shared/Messages';
import Notifications from './pages/shared/Notifications';
import Settings from './pages/shared/Settings';
import ExamList from './pages/shared/ExamList';
import ExamForm from './pages/shared/ExamForm';
import TakeExam from './pages/shared/TakeExam';
import AssignmentList from './pages/shared/AssignmentList';
import AssignmentForm from './pages/shared/AssignmentForm';
import AttendancePage from './pages/shared/AttendancePage';
import PaymentsPage from './pages/shared/PaymentsPage';
import CertificatesPage from './pages/shared/CertificatesPage';
import AnnouncementsPage from './pages/shared/AnnouncementsPage';
import QuizList from './pages/shared/QuizList';
import QuizForm from './pages/shared/QuizForm';
import QuizManage from './pages/shared/QuizManage';
import TakeQuiz from './pages/shared/TakeQuiz';
import ForumPage from './pages/shared/ForumPage';
import ForumTopic from './pages/shared/ForumTopic';
import TimetablePage from './pages/shared/TimetablePage';
import LiveClassesPage from './pages/shared/LiveClassesPage';
import CalendarPage from './pages/shared/CalendarPage';
import QuestionBankPage from './pages/shared/QuestionBankPage';
import ProfilePage from './pages/shared/ProfilePage';

function RoleDashboard({ role }) {
  if (role === 'admin' || role === 'super_admin') return <AdminDashboard />;
  if (role === 'teacher') return <TeacherDashboard />;
  if (role === 'student') return <StudentDashboard />;
  if (role === 'parent') return <ParentDashboard />;
  return <Navigate to="/" />;
}

function DashboardRoutes({ roles }) {
  return (
    <ProtectedRoute>
      <RoleGuard roles={roles}>
        <DashboardLayout />
      </RoleGuard>
    </ProtectedRoute>
  );
}

export default function App() {
  const checkAuth = useAuthStore((s) => s.checkAuth);
  const initTheme = useUIStore((s) => s.initTheme);

  useEffect(() => {
    initTheme();
    checkAuth();
    AOS.init({ duration: 800, once: true, offset: 100 });
    return () => {
      AOS.refresh();
    };
  }, []);

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/courses" element={<CourseCatalog />} />
          <Route path="/courses/:slug" element={<CourseDetail />} />
        </Route>

        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
        </Route>

        <Route path="/admin" element={<DashboardRoutes roles={['super_admin', 'admin']} />}>
          <Route index element={<AdminDashboard />} />
          <Route path="courses" element={<CourseList />} />
          <Route path="courses/create" element={<CourseForm />} />
          <Route path="courses/:id" element={<CourseManage />} />
          <Route path="courses/:id/edit" element={<CourseForm />} />
          <Route path="courses/:courseId/exams" element={<ExamList />} />
          <Route path="courses/:courseId/exams/create" element={<ExamForm />} />
          <Route path="courses/:courseId/exams/:examId/edit" element={<ExamForm />} />
          <Route path="courses/:courseId/assignments" element={<AssignmentList />} />
          <Route path="courses/:courseId/assignments/create" element={<AssignmentForm />} />
          <Route path="courses/:courseId/assignments/:assignmentId/edit" element={<AssignmentForm />} />
          <Route path="courses/:courseId/attendance" element={<AttendancePage />} />
          <Route path="exams/:examId/take" element={<TakeExam />} />
          <Route path="users" element={<UserList />} />
          <Route path="messages" element={<Messages />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="certificates" element={<CertificatesPage />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="courses/:courseId/quizzes" element={<QuizList />} />
          <Route path="courses/:courseId/quizzes/create" element={<QuizForm />} />
          <Route path="courses/:courseId/quizzes/:quizId/edit" element={<QuizForm />} />
          <Route path="courses/:courseId/quizzes/:quizId/manage" element={<QuizManage />} />
          <Route path="quizzes/:quizId/take" element={<TakeQuiz />} />
          <Route path="courses/:courseId/forum" element={<ForumPage />} />
          <Route path="forum/topics/:topicId" element={<ForumTopic />} />
          <Route path="timetable" element={<TimetablePage />} />
          <Route path="live-classes" element={<LiveClassesPage />} />
          <Route path="courses/:courseId/live-classes" element={<LiveClassesPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="question-bank" element={<QuestionBankPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="/teacher" element={<DashboardRoutes roles={['teacher', 'super_admin']} />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="courses" element={<CourseList />} />
          <Route path="courses/create" element={<CourseForm />} />
          <Route path="courses/:id" element={<CourseManage />} />
          <Route path="courses/:id/edit" element={<CourseForm />} />
          <Route path="courses/:courseId/exams" element={<ExamList />} />
          <Route path="courses/:courseId/exams/create" element={<ExamForm />} />
          <Route path="courses/:courseId/exams/:examId/edit" element={<ExamForm />} />
          <Route path="courses/:courseId/assignments" element={<AssignmentList />} />
          <Route path="courses/:courseId/assignments/create" element={<AssignmentForm />} />
          <Route path="courses/:courseId/assignments/:assignmentId/edit" element={<AssignmentForm />} />
          <Route path="courses/:courseId/attendance" element={<AttendancePage />} />
          <Route path="messages" element={<Messages />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="courses/:courseId/quizzes" element={<QuizList />} />
          <Route path="quizzes/:quizId/take" element={<TakeQuiz />} />
          <Route path="courses/:courseId/forum" element={<ForumPage />} />
          <Route path="forum/topics/:topicId" element={<ForumTopic />} />
          <Route path="timetable" element={<TimetablePage />} />
          <Route path="live-classes" element={<LiveClassesPage />} />
          <Route path="courses/:courseId/live-classes" element={<LiveClassesPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="question-bank" element={<QuestionBankPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="/student" element={<DashboardRoutes roles={['student']} />}>
          <Route index element={<StudentDashboard />} />
          <Route path="courses" element={<CourseList />} />
          <Route path="courses/:courseId/exams" element={<ExamList />} />
          <Route path="exams/:examId/take" element={<TakeExam />} />
          <Route path="courses/:courseId/assignments" element={<AssignmentList />} />
          <Route path="attendance" element={<AttendancePage />} />
          <Route path="messages" element={<Messages />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="certificates" element={<CertificatesPage />} />
          <Route path="courses/:courseId/quizzes" element={<QuizList />} />
          <Route path="quizzes/:quizId/take" element={<TakeQuiz />} />
          <Route path="courses/:courseId/forum" element={<ForumPage />} />
          <Route path="forum/topics/:topicId" element={<ForumTopic />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="/parent" element={<DashboardRoutes roles={['parent']} />}>
          <Route index element={<ParentDashboard />} />
          <Route path="messages" element={<Messages />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="calendar" element={<CalendarPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
