import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Megaphone, Plus, Trash2, Loader2 } from 'lucide-react';
import { announcementService } from '../../services/announcementService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function AnnouncementsPage() {
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [creating, setCreating] = useState(false);

  const canCreate = role === 'super_admin' || role === 'admin' || role === 'teacher';
  const canDelete = role === 'super_admin' || role === 'admin';

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  async function fetchAnnouncements() {
    setLoading(true);
    try {
      const res = await announcementService.list({ role });
      setAnnouncements(res.data || []);
    } catch {
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate() {
    if (!title.trim() || !content.trim()) { toast.error('Title and content are required'); return; }
    setCreating(true);
    try {
      await announcementService.create({ title: title.trim(), content: content.trim() });
      toast.success('Announcement created');
      setShowForm(false);
      setTitle('');
      setContent('');
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create announcement');
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this announcement?')) return;
    try {
      await announcementService.remove(id);
      toast.success('Announcement deleted');
      fetchAnnouncements();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Announcements</h1>
        {canCreate && (
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> New Announcement
          </button>
        )}
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create Announcement</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Title *</label>
              <input value={title} onChange={e => setTitle(e.target.value)} className="input-field" placeholder="Announcement title" />
            </div>
            <div>
              <label className="label">Content *</label>
              <textarea value={content} onChange={e => setContent(e.target.value)} rows={4} className="input-field" placeholder="Write your announcement..." />
            </div>
            <div className="flex gap-3">
              <button onClick={handleCreate} disabled={creating} className="btn-primary flex items-center gap-2">
                {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                Publish
              </button>
              <button onClick={() => { setShowForm(false); setTitle(''); setContent(''); }} className="btn-secondary">Cancel</button>
            </div>
          </div>
        </motion.div>
      )}

      {announcements.length === 0 ? (
        <div className="text-center py-20">
          <Megaphone className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No announcements yet</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {announcements.map((a, i) => (
            <motion.div key={a.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4 flex-1">
                  <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center shrink-0 mt-1">
                    <Megaphone className="w-5 h-5 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{a.title}</h3>
                    <p className="text-sm text-gray-500 mt-1 mb-2">
                      {a.author?.first_name && <span>{a.author.first_name} {a.author.last_name} &middot; </span>}
                      {new Date(a.created_at || a.date).toLocaleDateString()}
                    </p>
                    <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{a.content}</p>
                  </div>
                </div>
                {canDelete && (
                  <button onClick={() => handleDelete(a.id)} className="p-2 text-gray-400 hover:text-red-600 shrink-0 ml-4">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
