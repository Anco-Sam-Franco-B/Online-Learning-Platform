import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Video, Calendar, Clock, Plus, Play, XCircle, Copy, ExternalLink, Loader2 } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import StatusBadge from '../../components/ui/StatusBadge';
import PageHeader from '../../components/ui/PageHeader';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import Skeleton from '../../components/ui/Skeleton';

export default function LiveClassesPage() {
  const { courseId } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [joinMeeting, setJoinMeeting] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', startTime: '', endTime: '' });
  const [creating, setCreating] = useState(false);

  const isTeacherOrAdmin = role === 'super_admin' || role === 'admin' || role === 'teacher';

  async function fetchClasses() {
    setLoading(true);
    try {
      const url = courseId ? `/live-classes/course/${courseId}` : '/live-classes';
      const res = await api.get(url);
      setClasses(res.data?.data || res.data || []);
    } catch {
      setClasses([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchClasses(); }, [courseId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.startTime || !form.endTime) {
      toast.error('Title, start time, and end time are required');
      return;
    }
    setCreating(true);
    try {
      const payload = { ...form, courseId: courseId };
      await api.post('/live-classes', payload);
      toast.success('Live class created');
      setShowForm(false);
      setForm({ title: '', description: '', startTime: '', endTime: '' });
      fetchClasses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create live class');
    } finally {
      setCreating(false);
    }
  };

  const handleStatus = async (id, status) => {
    try {
      await api.patch(`/live-classes/${id}/status`, { status });
      toast.success(`Class ${status}`);
      fetchClasses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    }
  };

  const copyUrl = (url) => {
    navigator.clipboard.writeText(url);
    toast.success('Meeting URL copied');
  };

  if (loading) {
    return (
      <div>
        <PageHeader title="Live Classes" />
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card p-4"><Skeleton variant="card" /></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Live Classes"
        subtitle={courseId ? 'For this course' : 'All live classes'}
        actions={isTeacherOrAdmin ? [{ icon: Plus, label: 'Schedule Class', onClick: () => setShowForm(true), variant: 'primary' }] : []}
      />

      {showForm && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card mb-6 p-6"
        >
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Schedule a Live Class</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="label">Title *</label>
              <input
                value={form.title}
                onChange={e => setForm({ ...form, title: e.target.value })}
                className="input-field"
                placeholder="e.g. Introduction to Algebra"
              />
            </div>
            <div>
              <label className="label">Description</label>
              <textarea
                value={form.description}
                onChange={e => setForm({ ...form, description: e.target.value })}
                rows={3}
                className="input-field"
                placeholder="What will be covered in this class?"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Start Time *</label>
                <input
                  type="datetime-local"
                  value={form.startTime}
                  onChange={e => setForm({ ...form, startTime: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label">End Time *</label>
                <input
                  type="datetime-local"
                  value={form.endTime}
                  onChange={e => setForm({ ...form, endTime: e.target.value })}
                  className="input-field"
                />
              </div>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              A Jitsi meeting URL will be auto-generated. Students can join from the class link.
            </p>
            <div className="flex gap-3">
              <button
                type="submit"
                disabled={creating}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                <Plus className="w-4 h-4" /> Schedule
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {classes.length === 0 ? (
        <EmptyState
          icon={Video}
          title="No live classes"
          description="No live classes have been scheduled yet."
          action={isTeacherOrAdmin ? { label: 'Schedule First Class', onClick: () => setShowForm(true) } : undefined}
        />
      ) : (
        <div className="space-y-4">
          {classes.map((lc, i) => (
            <motion.div
              key={lc.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card p-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center flex-shrink-0">
                    <Video className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{lc.title}</h3>
                      <StatusBadge status={lc.status || 'scheduled'} />
                    </div>
                    {lc.description && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{lc.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                      {lc.start_time && (
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-4 h-4" />
                          {new Date(lc.start_time).toLocaleDateString(undefined, {
                            weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
                          })}
                        </span>
                      )}
                      {lc.start_time && (
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-4 h-4" />
                          {new Date(lc.start_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          {lc.end_time && ` - ${new Date(lc.end_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                        </span>
                      )}
                    </div>
                    {lc.teacher_name && (
                      <p className="text-xs text-gray-400 mt-1">by {lc.teacher_name}</p>
                    )}
                    {lc.course_title && (
                      <p className="text-xs text-primary-600 dark:text-primary-400 mt-0.5">{lc.course_title}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {lc.meeting_url && (
                    <button
                      onClick={() => copyUrl(lc.meeting_url)}
                      className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Copy meeting URL"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  )}
                  {lc.status !== 'cancelled' && lc.status !== 'ended' && (
                    <button
                      onClick={() => setJoinMeeting(lc)}
                      className="btn-primary text-xs flex items-center gap-1.5 px-4 py-2"
                    >
                      <Video className="w-3.5 h-3.5" /> Join
                    </button>
                  )}
                  {lc.status === 'live' && (
                    <span className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs rounded-full font-medium">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      LIVE
                    </span>
                  )}
                  {isTeacherOrAdmin && lc.status === 'scheduled' && (
                    <button
                      onClick={() => handleStatus(lc.id, 'live')}
                      className="btn-primary text-xs flex items-center gap-1"
                      title="Start class"
                    >
                      <Play className="w-3 h-3" /> Start
                    </button>
                  )}
                  {isTeacherOrAdmin && lc.status === 'live' && (
                    <button
                      onClick={() => handleStatus(lc.id, 'ended')}
                      className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                      title="End class"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                  {isTeacherOrAdmin && lc.status === 'scheduled' && (
                    <button
                      onClick={() => handleStatus(lc.id, 'cancelled')}
                      className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20"
                      title="Cancel class"
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <Modal
        isOpen={!!joinMeeting}
        onClose={() => setJoinMeeting(null)}
        title={joinMeeting?.title || 'Live Class'}
        size="full"
      >
        <div className="flex flex-col gap-4">
          {joinMeeting?.meeting_url && (
            <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 min-w-0">
                <ExternalLink className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{joinMeeting.meeting_url}</span>
              </div>
              <button
                onClick={() => copyUrl(joinMeeting.meeting_url)}
                className="flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700 flex-shrink-0 ml-2"
              >
                <Copy className="w-3.5 h-3.5" /> Copy URL
              </button>
            </div>
          )}
          <div className="w-full rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700" style={{ height: '70vh' }}>
            <iframe
              src={joinMeeting?.meeting_url || `https://meet.jit.si/lms-${joinMeeting?.id}`}
              allow="camera; microphone; fullscreen; display-capture; autoplay"
              className="w-full h-full"
              title="Jitsi Meeting"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
