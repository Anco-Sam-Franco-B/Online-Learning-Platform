import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, Calendar, User, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { attendanceService } from '../../services/attendanceService';
import { userService } from '../../services/userService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['present', 'absent', 'late', 'excused'];
const STATUS_CLASSES = {
  present: 'badge-success',
  absent: 'badge-danger',
  late: 'badge-warning',
  excused: 'badge-info',
};
const STATUS_ICONS = {
  present: CheckCircle,
  absent: XCircle,
  late: Clock,
  excused: AlertTriangle,
};

export default function AttendancePage() {
  const { courseId } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const canManage = role === 'super_admin' || role === 'admin' || role === 'teacher';

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(canManage ? 'mark' : 'my');
  const [selectedStudent, setSelectedStudent] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('present');
  const [batchStatus, setBatchStatus] = useState('present');
  const [batchMode, setBatchMode] = useState(false);
  const [myAttendance, setMyAttendance] = useState([]);
  const [reportData, setReportData] = useState(null);
  const [reportStudent, setReportStudent] = useState('');

  useEffect(() => {
    if (canManage) {
      userService.listStudents().then(res => setStudents(res.data || [])).catch(() => {});
    }
    if (!canManage) {
      loadMyAttendance();
    }
    setLoading(false);
  }, []);

  async function loadMyAttendance() {
    try {
      const res = await attendanceService.listMy({ course_id: courseId });
      setMyAttendance(res.data || []);
    } catch {
      setMyAttendance([]);
    }
  }

  async function handleMark() {
    if (!selectedStudent) { toast.error('Select a student'); return; }
    try {
      await attendanceService.mark({ student_id: selectedStudent, course_id: courseId, status: selectedStatus });
      toast.success('Attendance marked');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to mark');
    }
  }

  async function handleBatchMark() {
    if (students.length === 0) { toast.error('No students in course'); return; }
    try {
      await attendanceService.markBatch({ course_id: courseId, status: batchStatus, student_ids: students.map(s => s.id) });
      toast.success('All students marked');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Batch mark failed');
    }
  }

  async function handleViewReport() {
    if (!reportStudent) { toast.error('Select a student'); return; }
    try {
      const res = await attendanceService.report(reportStudent, courseId);
      setReportData(res.data);
    } catch {
      toast.error('Failed to load report');
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  const tabs = canManage
    ? [{ key: 'mark', label: 'Mark Attendance' }, { key: 'report', label: 'View Report' }]
    : [{ key: 'my', label: 'My Attendance' }];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Attendance</h1>
      </div>

      <div className="flex gap-2 mb-6">
        {tabs.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.key ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'mark' && canManage && (
        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Mark Individual</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Student</label>
                <select value={selectedStudent} onChange={e => setSelectedStudent(e.target.value)} className="input-field">
                  <option value="">Select student</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} className="input-field">
                  {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
              </div>
              <div className="flex items-end">
                <button onClick={handleMark} className="btn-primary">Mark</button>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Batch Mark All</h2>
              <button onClick={() => setBatchMode(!batchMode)} className="btn-secondary text-sm">
                {batchMode ? 'Cancel' : 'Mark All'}
              </button>
            </div>
            {batchMode && (
              <div className="flex items-center gap-4">
                <select value={batchStatus} onChange={e => setBatchStatus(e.target.value)} className="input-field w-40">
                  {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                </select>
                <button onClick={handleBatchMark} className="btn-primary">{students.length} students</button>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'report' && canManage && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Attendance Report</h2>
          <div className="flex items-end gap-4 mb-6">
            <div className="flex-1">
              <label className="label">Student</label>
              <select value={reportStudent} onChange={e => setReportStudent(e.target.value)} className="input-field">
                <option value="">Select student</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.first_name} {s.last_name}</option>
                ))}
              </select>
            </div>
            <button onClick={handleViewReport} className="btn-primary">View Report</button>
          </div>

          {reportData && (
            <div>
              <div className="grid grid-cols-4 gap-4 mb-6">
                {STATUS_OPTIONS.map(s => {
                  const count = reportData.records?.filter(r => r.status === s).length || 0;
                  const Icon = STATUS_ICONS[s];
                  return (
                    <div key={s} className="text-center p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                      <Icon className="w-6 h-6 mx-auto mb-1 text-gray-500" />
                      <p className="text-2xl font-bold text-gray-900 dark:text-white">{count}</p>
                      <p className="text-xs text-gray-500 capitalize">{s}</p>
                    </div>
                  );
                })}
              </div>
              {reportData.records?.length > 0 ? (
                <div className="space-y-2">
                  {reportData.records.map((r, i) => (
                    <div key={i} className="flex items-center justify-between p-3 border border-gray-200 dark:border-gray-600 rounded-lg">
                      <span className="text-sm text-gray-600 dark:text-gray-400">{new Date(r.date).toLocaleDateString()}</span>
                      <span className={`text-sm ${STATUS_CLASSES[r.status]}`}>{r.status}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm">No records found.</p>
              )}
            </div>
          )}
        </div>
      )}

      {tab === 'my' && !canManage && (
        <div>
          {myAttendance.length === 0 ? (
            <div className="text-center py-20">
              <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No attendance records</p>
            </div>
          ) : (
            <div className="grid gap-3">
              {myAttendance.map((a, i) => {
                const Icon = STATUS_ICONS[a.status] || Calendar;
                return (
                  <motion.div key={a.id || i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className="card flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Icon className="w-5 h-5 text-gray-500" />
                      <span className="text-sm text-gray-500">{new Date(a.date).toLocaleDateString()}</span>
                    </div>
                    <span className={`text-sm ${STATUS_CLASSES[a.status]}`}>{a.status}</span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
