import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Eye, Loader2 } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';

export default function ParentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.parent()
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  const children = data?.children || [];

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Parent Dashboard</h1>
      </motion.div>

      {children.length === 0 ? (
        <div className="text-center py-20">
          <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-gray-400 text-lg">No children linked to your account</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {children.map((child, i) => (
            <motion.div
              key={child.id || i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="card"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                    <GraduationCap className="w-6 h-6 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {child.first_name} {child.last_name}
                    </h3>
                    <p className="text-sm text-gray-500">{child.email}</p>
                  </div>
                </div>
                <button className="text-primary-600 hover:text-primary-700">
                  <Eye className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{child.average_grade || 'N/A'}</p>
                  <p className="text-xs text-gray-500">Grade</p>
                </div>
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <p className="text-2xl font-bold text-green-600">{child.attendance_rate || 0}%</p>
                  <p className="text-xs text-gray-500">Attendance</p>
                </div>
                <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{child.enrolled_courses || 0}</p>
                  <p className="text-xs text-gray-500">Courses</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="btn-secondary text-xs py-2 px-3 flex-1 text-center">View Details</button>
                <button className="btn-primary text-xs py-2 px-3 flex-1">Message Teacher</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
