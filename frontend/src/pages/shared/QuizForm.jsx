import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowLeft } from 'lucide-react';
import { quizService } from '../../services/quizService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function QuizForm() {
  const { courseId, quizId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const isEditing = Boolean(quizId);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const [form, setForm] = useState({
    title: '',
    description: '',
    passing_score: 50,
    time_limit_minutes: 30,
    max_attempts: 1,
  });

  useEffect(() => {
    if (isEditing) {
      quizService.getById(quizId).then(res => {
        const e = res.data;
        setForm({
          title: e.title || '',
          description: e.description || '',
          passing_score: e.passing_score ?? 50,
          time_limit_minutes: e.time_limit_minutes ?? 30,
          max_attempts: e.max_attempts ?? 1,
        });
      }).catch(() => toast.error('Failed to load quiz')).finally(() => setFetching(false));
    }
  }, [quizId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = {
        ...form,
        passing_score: parseInt(form.passing_score),
        time_limit_minutes: parseInt(form.time_limit_minutes),
        max_attempts: parseInt(form.max_attempts),
        course_id: courseId,
      };
      if (isEditing) {
        await quizService.update(quizId, data);
        toast.success('Quiz updated');
        navigate(`/${role}/courses/${courseId}/quizzes`);
      } else {
        await quizService.create(data);
        toast.success('Quiz created');
        navigate(`/${role}/courses/${courseId}/quizzes`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  if (fetching) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          {isEditing ? 'Edit Quiz' : 'Create Quiz'}
        </h1>
        <form onSubmit={handleSubmit} className="card space-y-6">
          <div>
            <label className="label">Title *</label>
            <input name="title" value={form.title} onChange={handleChange} required className="input-field" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea name="description" value={form.description} onChange={handleChange} rows={4} className="input-field" />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Passing Score (%)</label>
              <input name="passing_score" type="number" min="0" max="100" value={form.passing_score} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="label">Time Limit (minutes)</label>
              <input name="time_limit_minutes" type="number" min="1" value={form.time_limit_minutes} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="label">Max Attempts</label>
              <input name="max_attempts" type="number" min="1" value={form.max_attempts} onChange={handleChange} className="input-field" />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditing ? 'Update Quiz' : 'Create Quiz'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
