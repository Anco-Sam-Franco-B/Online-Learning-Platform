import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowLeft } from 'lucide-react';
import { assignmentService } from '../../services/assignmentService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function AssignmentForm() {
  const { courseId, assignmentId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const isEditing = Boolean(assignmentId);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const [form, setForm] = useState({
    title: '',
    description: '',
    due_date: '',
    max_score: 100,
    attachment: '',
  });

  useEffect(() => {
    if (isEditing) {
      assignmentService.getById(assignmentId).then(res => {
        const a = res.data;
        setForm({
          title: a.title || '',
          description: a.description || '',
          due_date: a.due_date ? a.due_date.slice(0, 16) : '',
          max_score: a.max_score ?? 100,
          attachment: a.attachment || '',
        });
      }).catch(() => toast.error('Failed to load assignment')).finally(() => setFetching(false));
    }
  }, [assignmentId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = {
        ...form,
        max_score: parseInt(form.max_score),
        course_id: courseId,
      };
      if (isEditing) {
        await assignmentService.update(assignmentId, data);
        toast.success('Assignment updated');
        navigate(`/${role}/courses/${courseId}/assignments`);
      } else {
        await assignmentService.create(data);
        toast.success('Assignment created');
        navigate(`/${role}/courses/${courseId}/assignments`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save assignment');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  if (fetching) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          {isEditing ? 'Edit Assignment' : 'Create Assignment'}
        </h1>
        <form onSubmit={handleSubmit} className="card space-y-6">
          <div>
            <label className="label">Title *</label>
            <input name="title" value={form.title} onChange={handleChange} required className="input-field" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={5} className="input-field" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Due Date</label>
              <input name="due_date" type="datetime-local" value={form.due_date} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="label">Max Score</label>
              <input name="max_score" type="number" min="1" value={form.max_score} onChange={handleChange} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label">Attachment URL</label>
            <input name="attachment" value={form.attachment} onChange={handleChange} className="input-field" placeholder="https://..." />
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditing ? 'Update Assignment' : 'Create Assignment'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
