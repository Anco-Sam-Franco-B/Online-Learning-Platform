import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Plus, Loader2, ArrowLeft, Send } from 'lucide-react';
import { forumService } from '../../services/forumService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function ForumPage() {
  const { courseId } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [creating, setCreating] = useState(false);

  async function fetchTopics() {
    setLoading(true);
    try {
      const res = await forumService.listTopics(courseId);
      setTopics(res.data || []);
    } catch {
      setTopics([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchTopics(); }, [courseId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setCreating(true);
    try {
      await forumService.createTopic({
        title: newTitle,
        content: newContent,
        course_id: courseId,
      });
      toast.success('Topic created');
      setNewTitle('');
      setNewContent('');
      setShowForm(false);
      fetchTopics();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create topic');
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to={`/${role}/courses/${courseId}`} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Forum</h1>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> New Topic
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Create Topic</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="label">Title *</label>
              <input value={newTitle} onChange={e => setNewTitle(e.target.value)} required className="input-field" placeholder="Topic title" />
            </div>
            <div>
              <label className="label">Content</label>
              <textarea value={newContent} onChange={e => setNewContent(e.target.value)} rows={4} className="input-field" placeholder="Optional description" />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
              <button type="submit" disabled={creating} className="btn-primary text-sm flex items-center gap-1">
                {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                <Send className="w-4 h-4" /> Create
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {topics.length === 0 ? (
        <div className="text-center py-20">
          <MessageSquare className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No topics yet</p>
          <button onClick={() => setShowForm(true)} className="btn-primary inline-flex items-center gap-2 mt-4">
            <Plus className="w-4 h-4" /> Create First Topic
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {topics.map((topic, i) => (
            <motion.div
              key={topic.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={`/${role}/courses/${courseId}/forum/${topic.id}`}
                className="card flex items-center gap-4 hover:border-primary-300 transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
                  <MessageSquare className="w-6 h-6 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-lg font-semibold text-gray-900 dark:text-white truncate">{topic.title}</p>
                  <p className="text-sm text-gray-500">
                    {topic.posts_count || 0} posts
                    {topic.author && <span> &middot; by {topic.author}</span>}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
