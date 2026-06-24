import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Users, GraduationCap, BookOpen, DollarSign, Activity } from 'lucide-react';
import { dashboardService } from '../../services/dashboardService';
import { analyticsService } from '../../services/analyticsService';
import StatCard from '../../components/ui/StatCard';
import ChartCard from '../../components/ui/ChartCard';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [enrollmentData, setEnrollmentData] = useState([]);
  const [userData, setUserData] = useState([]);
  const [completionData, setCompletionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'));
    const obs = new MutationObserver(() => setIsDark(document.documentElement.classList.contains('dark')));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    const fetchDashboard = dashboardService.admin().then(r => setData(r.data));
    const fetchCharts = Promise.all([
      analyticsService.getRevenue(30).then(r => setRevenueData(r.data || [])).catch(() => {}),
      analyticsService.getEnrollments(30).then(r => setEnrollmentData(r.data || [])).catch(() => {}),
      analyticsService.getUsers().then(r => setUserData(r.data || [])).catch(() => {}),
      analyticsService.getCompletion().then(r => setCompletionData(r.data || [])).catch(() => {}),
    ]);
    Promise.all([fetchDashboard, fetchCharts]).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const gridColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const textColor = isDark ? '#9ca3af' : '#6b7280';

  const lineOpts = useMemo(() => ({
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: gridColor }, ticks: { color: textColor } },
      y: { grid: { color: gridColor }, ticks: { color: textColor } },
    },
  }), [isDark]);

  const barOpts = useMemo(() => ({
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: textColor } },
      y: { beginAtZero: true, grid: { color: gridColor }, ticks: { color: textColor } },
    },
  }), [isDark]);

  const doughnutOpts = useMemo(() => ({
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: textColor, padding: 16, usePointStyle: true } } },
    cutout: '65%',
  }), [isDark]);

  const revenueChart = useMemo(() => ({
    labels: revenueData.map(d => d.date ? new Date(d.date).toLocaleDateString() : ''),
    datasets: [{
      label: 'Revenue',
      data: revenueData.map(d => parseFloat(d.revenue) || 0),
      borderColor: '#10b981',
      backgroundColor: 'rgba(16,185,129,0.1)',
      fill: true, tension: 0.4, pointRadius: 3, pointHoverRadius: 6,
    }],
  }), [revenueData]);

  const enrollmentChart = useMemo(() => ({
    labels: enrollmentData.map(d => d.date ? new Date(d.date).toLocaleDateString() : ''),
    datasets: [{
      label: 'Enrollments',
      data: enrollmentData.map(d => parseInt(d.count) || 0),
      borderColor: '#6366f1',
      backgroundColor: 'rgba(99,102,241,0.1)',
      fill: true, tension: 0.4, pointRadius: 3, pointHoverRadius: 6,
    }],
  }), [enrollmentData]);

  const userChart = useMemo(() => ({
    labels: userData.map(d => d.role ? d.role.charAt(0).toUpperCase() + d.role.slice(1) : ''),
    datasets: [{
      data: userData.map(d => parseInt(d.count) || 0),
      backgroundColor: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'],
      borderWidth: 0, hoverOffset: 8,
    }],
  }), [userData]);

  const completionChart = useMemo(() => ({
    labels: completionData.map(d => d.title ? (d.title.length > 15 ? d.title.substring(0, 15) + '...' : d.title) : ''),
    datasets: [{
      label: 'Completion %',
      data: completionData.map(d => parseFloat(d.completion_rate) || 0),
      backgroundColor: '#6366f1',
      borderRadius: 4,
    }],
  }), [completionData]);

  if (loading) {
    return (
      <div>
        <div className="skeleton h-8 w-64 mb-6 rounded" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-32 rounded-xl" />)}
        </div>
        <div className="grid lg:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => <div key={i} className="skeleton h-72 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Admin Dashboard</h1>
      </motion.div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Total Students" value={data?.totalStudents?.toLocaleString() || '0'} icon={Users} trend={{ isUp: true, value: `+${data?.newStudentsThisMonth || 0}` }} color="blue" />
        <StatCard title="Total Teachers" value={data?.totalTeachers?.toLocaleString() || '0'} icon={GraduationCap} color="purple" />
        <StatCard title="Total Courses" value={data?.totalCourses?.toLocaleString() || '0'} icon={BookOpen} trend={{ isUp: true, value: `${data?.publishedCourses || 0} published` }} color="green" />
        <StatCard title="Total Revenue" value={data?.totalRevenue ? `$${parseFloat(data.totalRevenue).toLocaleString()}` : '$0'} icon={DollarSign} color="indigo" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <ChartCard title="Revenue Trend" subtitle="Last 30 days" loading={loading && revenueData.length === 0}>
          {revenueData.length === 0 ? (
            <div className="flex items-center justify-center text-sm text-gray-400" style={{ height: 300 }}>No revenue data available</div>
          ) : (
            <div style={{ height: 300 }}><Line data={revenueChart} options={lineOpts} /></div>
          )}
        </ChartCard>

        <ChartCard title="Enrollments Trend" subtitle="Last 30 days" loading={loading && enrollmentData.length === 0}>
          {enrollmentData.length === 0 ? (
            <div className="flex items-center justify-center text-sm text-gray-400" style={{ height: 300 }}>No enrollment data available</div>
          ) : (
            <div style={{ height: 300 }}><Line data={enrollmentChart} options={lineOpts} /></div>
          )}
        </ChartCard>

        <ChartCard title="User Distribution" loading={loading && userData.length === 0}>
          {userData.length === 0 ? (
            <div className="flex items-center justify-center text-sm text-gray-400" style={{ height: 300 }}>No user data available</div>
          ) : (
            <div className="flex justify-center items-center" style={{ height: 300 }}>
              <div style={{ width: 260, height: 260 }}><Doughnut data={userChart} options={doughnutOpts} /></div>
            </div>
          )}
        </ChartCard>

        <ChartCard title="Course Completion" subtitle="Completion rate per course" loading={loading && completionData.length === 0}>
          {completionData.length === 0 ? (
            <div className="flex items-center justify-center text-sm text-gray-400" style={{ height: 300 }}>No completion data available</div>
          ) : (
            <div style={{ height: 300 }}><Bar data={completionChart} options={barOpts} /></div>
          )}
        </ChartCard>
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
