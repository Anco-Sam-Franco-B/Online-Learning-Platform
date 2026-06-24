import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowLeft, Send, Trash2, User } from 'lucide-react';
import { forumService } from '../../services/forumService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function ForumTopic() {
  const { courseId, topicId } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [topic, setTopic] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [replyContent, setReplyContent] = useState('');
  const [replying, setReplying] = useState(false);

  const canDelete = role === 'super_admin' || role === 'admin' || role === 'teacher';

  useEffect(() => {
    async function init() {
      try {
        const t = await forumService.getTopic(topicId);
        setTopic(t.data);
        const p = await forumService.listPosts(topicId);
        setPosts(p.data || []);
      } catch {
        toast.error('Failed to load topic');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [topicId]);

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyContent.trim()) return;
    setReplying(true);
    try {
      await forumService.createPost({
        topic_id: topicId,
        content: replyContent,
      });
      toast.success('Reply posted');
      setReplyContent('');
      const p = await forumService.listPosts(topicId);
      setPosts(p.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reply');
    } finally {
      setReplying(false);
    }
  };

  const handleDeletePost = async (postId) => {
    if (!confirm('Delete this post?')) return;
    try {
      await forumService.removePost(postId);
      setPosts(posts.filter(p => p.id !== postId));
      toast.success('Post deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  if (!topic) return <div className="text-center py-20 text-gray-500">Topic not found</div>;

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <Link to={`/${role}/courses/${courseId}/forum`} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{topic.title}</h1>
          <p className="text-sm text-gray-500">{posts.length} posts</p>
        </div>
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-gray-500">No replies yet. Be the first to respond!</p>
        </div>
      ) : (
        <div className="space-y-4 mb-6">
          {posts.map((post, i) => (
            <motion.div
              key={post.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                    <User className="w-5 h-5 text-gray-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">{post.author_name || post.author || 'Unknown'}</p>
                    <p className="text-xs text-gray-500">{post.created_at ? new Date(post.created_at).toLocaleDateString() : ''}</p>
                  </div>
                </div>
                {canDelete && (
                  <button onClick={() => handleDeletePost(post.id)} className="p-1 text-gray-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{post.content}</p>
            </motion.div>
          ))}
        </div>
      )}

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Post a Reply</h3>
        <form onSubmit={handleReply} className="space-y-4">
          <textarea value={replyContent} onChange={e => setReplyContent(e.target.value)} rows={4}
            placeholder="Write your reply..." className="input-field" required />
          <div className="flex justify-end">
            <button type="submit" disabled={replying} className="btn-primary text-sm flex items-center gap-1">
              {replying && <Loader2 className="w-4 h-4 animate-spin" />}
              <Send className="w-4 h-4" /> Post Reply
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
