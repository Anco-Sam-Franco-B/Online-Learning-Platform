import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowLeft } from 'lucide-react';
import { courseService, categoryService } from '../../services/courseService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function CourseForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const isEditing = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditing);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '', description: '', level: 'beginner',
    category_id: '', price: '', status: 'draft',
  });

  useEffect(() => {
    categoryService.list().then(res => setCategories(res.data || [])).catch(() => {});
    if (isEditing) {
      courseService.getById(id).then(res => {
        const c = res.data;
        setForm({
          title: c.title || '', description: c.description || '',
          level: c.level || 'beginner', category_id: c.category_id || '',
          price: c.price || '', status: c.status || 'draft',
        });
      }).catch(() => toast.error('Failed to load course')).finally(() => setFetching(false));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = { ...form, price: form.price ? parseFloat(form.price) : null };
      if (isEditing) {
        await courseService.update(id, data);
        toast.success('Course updated');
      } else {
        const res = await courseService.create(data);
        toast.success('Course created');
        navigate(`/${role}/courses/${res.data.id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save course');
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
          {isEditing ? 'Edit Course' : 'Create Course'}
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
              <label className="label">Level</label>
              <select name="level" value={form.level} onChange={handleChange} className="input-field">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select name="category_id" value={form.category_id} onChange={handleChange} className="input-field">
                <option value="">None</option>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Price ($)</label>
              <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={handleChange} className="input-field" placeholder="0 = Free" />
            </div>
            <div>
              <label className="label">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="input-field">
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEditing ? 'Update Course' : 'Create Course'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
