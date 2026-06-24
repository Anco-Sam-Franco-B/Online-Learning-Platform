import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Users, GraduationCap, DollarSign, TrendingUp, Activity, Loader2 } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.admin()
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  const stats = [
    { icon: Users, label: 'Total Students', value: data?.totalStudents?.toLocaleString() || '0', change: `+${data?.newStudentsThisMonth || 0} this month`, color: 'from-blue-500 to-blue-600' },
    { icon: GraduationCap, label: 'Total Teachers', value: data?.totalTeachers?.toLocaleString() || '0', change: 'Active', color: 'from-purple-500 to-purple-600' },
    { icon: BookOpen, label: 'Total Courses', value: data?.totalCourses?.toLocaleString() || '0', change: `${data?.publishedCourses || 0} published`, color: 'from-emerald-500 to-emerald-600' },
    { icon: DollarSign, label: 'Total Revenue', value: data?.totalRevenue ? `$${parseFloat(data.totalRevenue).toLocaleString()}` : '$0', change: '+0%', color: 'from-amber-500 to-amber-600' },
  ];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Admin Dashboard</h1>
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
              <span className="text-sm text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                <TrendingUp className="w-3 h-3" /> {stat.change}
              </span>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Enrollments</h3>
          <div className="space-y-3">
            {(data?.recentEnrollments || []).length === 0 ? (
              <p className="text-sm text-gray-500 py-4 text-center">No recent enrollments</p>
            ) : (
              data.recentEnrollments.map((e, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <Users className="w-4 h-4 text-primary-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">{e.student_name || `Student #${e.student_id}`}</p>
                      <p className="text-xs text-gray-500">{e.course_title || `Course #${e.course_id}`}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">{e.enrolled_at ? new Date(e.enrolled_at).toLocaleDateString() : ''}</span>
                </div>
              ))
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} className="card">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Platform Activity</h3>
          <div className="space-y-3">
            {(data?.recentActivity || []).length === 0 ? (
              <p className="text-sm text-gray-500 py-4 text-center">No recent activity</p>
            ) : (
              data.recentActivity.map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <Activity className="w-4 h-4 text-primary-600" />
                    <span className="text-sm text-gray-600 dark:text-gray-300">{item.action} {item.resource}</span>
                  </div>
                  <span className="text-xs text-gray-400">{item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}</span>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
