import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, PlayCircle, Award, TrendingUp, Loader2 } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { Link } from 'react-router-dom';

export default function StudentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.student()
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  const stats = [
    { icon: BookOpen, label: 'Enrolled Courses', value: data?.enrolledCourses?.toString() || '0', change: 'Active', color: 'from-blue-500 to-blue-600' },
    { icon: PlayCircle, label: 'Lessons Completed', value: data?.completedLessons?.toString() || '0', change: 'Progress', color: 'from-purple-500 to-purple-600' },
    { icon: Award, label: 'Certificates', value: data?.certificates?.toString() || '0', change: 'Earned', color: 'from-emerald-500 to-emerald-600' },
    { icon: TrendingUp, label: 'Avg Grade', value: data?.averageGrade ? `${data.averageGrade}%` : 'N/A', change: 'Overall', color: 'from-amber-500 to-amber-600' },
  ];

  const courses = data?.courses || [];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Student Dashboard</h1>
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
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">My Courses</h3>
          <div className="space-y-4">
            {courses.length === 0 ? (
              <p className="text-sm text-gray-500 py-4 text-center">
                Not enrolled in any courses yet.{' '}
                <Link to="/courses" className="text-primary-600 hover:underline">Browse courses</Link>
              </p>
            ) : (
              courses.map((course, i) => (
                <div key={i} className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900 dark:text-white">{course.title}</h4>
                    <span className="text-sm font-medium text-primary-600">{course.progress || 0}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-200 dark:bg-gray-600 rounded-full mb-2">
                    <div className="h-full bg-primary-600 rounded-full" style={{ width: `${course.progress || 0}%` }} />
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Upcoming Deadlines</h3>
          <div className="space-y-3">
            {(data?.upcomingDeadlines || []).length === 0 ? (
              <p className="text-sm text-gray-500 py-4 text-center">No upcoming deadlines</p>
            ) : (
              data.upcomingDeadlines.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.course}</p>
                  </div>
                  <span className="text-xs text-red-600 dark:text-red-400 font-medium">{item.due}</span>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
