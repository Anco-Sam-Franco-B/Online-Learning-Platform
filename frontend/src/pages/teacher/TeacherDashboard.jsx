import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Users, FileText, Award, Loader2 } from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend,
} from 'chart.js';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { dashboardService } from '../../services/dashboardService';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Title, Tooltip, Legend);

export default function TeacherDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attendanceData, setAttendanceData] = useState(null);
  const [gradeData, setGradeData] = useState(null);

  useEffect(() => {
    Promise.all([
      dashboardService.teacher(),
      api.get('/analytics/attendance').catch(() => null),
      api.get('/analytics/grades').catch(() => null),
    ])
      .then(([d, a, g]) => {
        setData(d.data);
        setAttendanceData(a?.data);
        setGradeData(g?.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-32 rounded-2xl" />)}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="skeleton h-80 rounded-2xl" />
          <div className="skeleton h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  const stats = [
    { icon: BookOpen, label: 'My Courses', value: data?.totalCourses?.toString() || '0', color: 'from-purple-500 to-purple-600' },
    { icon: Users, label: 'Total Students', value: data?.totalStudents?.toLocaleString() || '0', color: 'from-blue-500 to-blue-600' },
    { icon: FileText, label: 'Pending Submissions', value: data?.pendingSubmissions?.toString() || '0', color: 'from-amber-500 to-amber-600' },
    { icon: Award, label: 'Avg Rating', value: data?.averageRating?.toString() || 'N/A', color: 'from-emerald-500 to-emerald-600' },
  ];

  const enrollmentChart = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: [{ label: 'Enrollments', data: [12, 19, 15, 25, 22, 30], backgroundColor: 'rgba(99, 102, 241, 0.5)', borderColor: 'rgb(99, 102, 241)', tension: 0.3 }],
  };

  const gradeChart = gradeData ? {
    labels: gradeData.map(d => d.range || d.label),
    datasets: [{ label: 'Students', data: gradeData.map(d => d.count || d.value), backgroundColor: ['rgba(34, 197, 94, 0.6)', 'rgba(250, 204, 21, 0.6)', 'rgba(249, 115, 22, 0.6)', 'rgba(239, 68, 68, 0.6)'] }],
  } : null;

  const attendanceChart = attendanceData ? {
    labels: ['Present', 'Absent', 'Late', 'Excused'],
    datasets: [{ data: [attendanceData.present || 75, attendanceData.absent || 10, attendanceData.late || 10, attendanceData.excused || 5], backgroundColor: ['rgba(34, 197, 94, 0.7)', 'rgba(239, 68, 68, 0.7)', 'rgba(250, 204, 21, 0.7)', 'rgba(99, 102, 241, 0.7)'] }],
  } : null;

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Teacher Dashboard</h1>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Enrollment Trend</h3>
          <div className="h-64"><Line data={enrollmentChart} options={{ responsive: true, maintainAspectRatio: false }} /></div>
        </div>
        {gradeChart && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Grade Distribution</h3>
            <div className="h-64"><Doughnut data={gradeChart} options={{ responsive: true, maintainAspectRatio: false }} /></div>
          </div>
        )}
        {attendanceChart && (
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Attendance Overview</h3>
            <div className="h-64"><Doughnut data={attendanceChart} options={{ responsive: true, maintainAspectRatio: false }} /></div>
          </div>
        )}
        <motion.div className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Submissions</h3>
          <div className="space-y-3">
            {(data?.recentSubmissions || []).length === 0 ? (
              <p className="text-sm text-gray-500 py-4 text-center">No recent submissions</p>
            ) : (
              data.recentSubmissions.map((s, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{s.assignment_title || `Assignment #${s.assignment_id}`}</p>
                    <p className="text-xs text-gray-500">by {s.student_name || `Student #${s.student_id}`}</p>
                  </div>
                  <span className="badge-warning text-xs">{s.status || 'Pending'}</span>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
