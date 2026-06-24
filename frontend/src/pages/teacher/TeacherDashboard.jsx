import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Users, FileText, Award, TrendingUp, Clock, Loader2 } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';

export default function TeacherDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.teacher()
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  const stats = [
    { icon: BookOpen, label: 'My Courses', value: data?.totalCourses?.toString() || '0', change: 'Active', color: 'from-purple-500 to-purple-600' },
    { icon: Users, label: 'Total Students', value: data?.totalStudents?.toLocaleString() || '0', change: 'Enrolled', color: 'from-blue-500 to-blue-600' },
    { icon: FileText, label: 'Pending Submissions', value: data?.pendingSubmissions?.toString() || '0', change: 'Needs grading', color: 'from-amber-500 to-amber-600' },
    { icon: Award, label: 'Avg Rating', value: data?.averageRating?.toString() || 'N/A', change: 'Performance', color: 'from-emerald-500 to-emerald-600' },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Teacher Dashboard</h1>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-green-600 dark:text-green-400 font-medium">{stat.change}</span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} className="card">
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

        <motion.div initial={{ opacity: 0, y: 20 }} className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">My Courses</h3>
          <div className="space-y-3">
            {(data?.courses || []).length === 0 ? (
              <p className="text-sm text-gray-500 py-4 text-center">No courses yet</p>
            ) : (
              data.courses.map((c, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <div className="flex items-center gap-3">
                    <BookOpen className="w-4 h-4 text-primary-600" />
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{c.title}</p>
                      <p className="text-xs text-gray-500">{c.student_count || 0} students</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
