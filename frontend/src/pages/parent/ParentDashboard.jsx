import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, Eye, Loader2 } from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import { dashboardService } from '../../services/dashboardService';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

export default function ParentDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dashboardService.parent()
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64" />
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2].map(i => <div key={i} className="skeleton h-64 rounded-2xl" />)}
        </div>
      </div>
    );
  }

  const children = data?.children || [];

  const gradeChart = children.length > 0 ? {
    labels: children.map(c => `${c.first_name} ${c.last_name}`),
    datasets: [{ label: 'Average Grade', data: children.map(c => c.average_grade || 0), backgroundColor: 'rgba(99, 102, 241, 0.6)' }],
  } : null;

  const attendanceChart = children.length > 0 ? {
    labels: children.map(c => `${c.first_name} ${c.last_name}`),
    datasets: [{ label: 'Attendance %', data: children.map(c => c.attendance_rate || 0), backgroundColor: 'rgba(34, 197, 94, 0.6)' }],
  } : null;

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
        <>
          <div className="grid lg:grid-cols-2 gap-6 mb-8">
            {gradeChart && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Grade Comparison</h3>
                <div className="h-64"><Bar data={gradeChart} options={{ responsive: true, maintainAspectRatio: false }} /></div>
              </div>
            )}
            {attendanceChart && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Attendance Comparison</h3>
                <div className="h-64"><Bar data={attendanceChart} options={{ responsive: true, maintainAspectRatio: false }} /></div>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {children.map((child, i) => (
              <motion.div key={child.id || i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                      <GraduationCap className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{child.first_name} {child.last_name}</h3>
                      <p className="text-sm text-gray-500">{child.email}</p>
                    </div>
                  </div>
                  <button className="text-primary-600 hover:text-primary-700"><Eye className="w-5 h-5" /></button>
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
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
