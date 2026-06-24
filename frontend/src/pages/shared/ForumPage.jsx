import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageSquare, Plus, Loader2, ArrowLeft, Send, Pin, Lock } from 'lucide-react';
import { forumService } from '../../services/forumService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import DataTable from '../../components/ui/DataTable';
import SearchInput from '../../components/ui/SearchInput';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import StatusBadge from '../../components/ui/StatusBadge';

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
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 10;

  async function fetchTopics() {
    setLoading(true);
    try {
      const res = await forumService.listTopics(courseId);
      const data = res.data || res || [];
      setTopics(Array.isArray(data) ? data : []);
      setTotalPages(Math.ceil((Array.isArray(data) ? data.length : 0) / pageSize) || 1);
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

  const filtered = topics.filter(t => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (t.title || '').toLowerCase().includes(s) || (t.author || '').toLowerCase().includes(s);
  });

  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const columns = [
    {
      key: 'title', label: 'Topic', sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center flex-shrink-0">
            <MessageSquare className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Link to={`/${role}/courses/${courseId}/forum/${r.id}`} className="font-medium text-gray-900 dark:text-white hover:text-primary-600">
                {r.title}
              </Link>
              {r.is_pinned && <StatusBadge status="pinned" size="sm" />}
              {r.is_locked && <StatusBadge status="locked" size="sm" />}
            </div>
          </div>
        </div>
      ),
    },
    { key: 'posts_count', label: 'Posts', sortable: true, render: (r) => (
      <span className="text-gray-500">{r.posts_count || 0}</span>
    )},
    { key: 'author', label: 'Author', sortable: true, render: (r) => (
      <span className="text-gray-500">{r.author || 'Unknown'}</span>
    )},
    {
      key: 'created_at', label: 'Created', sortable: true,
      render: (r) => (
        <span className="text-gray-500">{r.created_at ? new Date(r.created_at).toLocaleDateString() : '-'}</span>
      ),
    },
  ];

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

      <div className="mb-6">
        <SearchInput value={search} onChange={val => { setSearch(val); setPage(1); }} placeholder="Search topics..." />
      </div>

      {!loading && filtered.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title={search ? 'No matching topics' : 'No topics yet'}
          description={search ? 'Try a different search term' : 'Start a new discussion.'}
          action={search ? undefined : { label: 'Create First Topic', onClick: () => setShowForm(true) }}
        />
      ) : (
        <DataTable columns={columns} data={paginated} loading={loading} sortable />
      )}

      <Pagination currentPage={page} totalPages={totalPages} totalItems={filtered.length} pageSize={pageSize} onPageChange={setPage} />
    </div>
  );
}
