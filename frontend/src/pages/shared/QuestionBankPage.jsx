import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Edit2, Trash2, Copy, Loader2 } from 'lucide-react';
import api from '../../services/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import SearchInput from '../../components/ui/SearchInput';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';
import StatusBadge from '../../components/ui/StatusBadge';

export default function QuestionBankPage() {
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ course: '', type: '', difficulty: '' });
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showDelete, setShowDelete] = useState(null);
  const [showImport, setShowImport] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    question_text: '', question_type: 'mcq', options: [{ text: '', correct: false }],
    points: 1, category: '', difficulty: 'medium', course_id: '',
  });

  const canManage = role === 'super_admin' || role === 'admin' || role === 'teacher';

  async function fetchQuestions() {
    setLoading(true);
    try {
      const params = {};
      if (filters.course) params.course_id = filters.course;
      if (filters.type) params.question_type = filters.type;
      if (filters.difficulty) params.difficulty = filters.difficulty;
      const res = await api.get('/question-bank', { params });
      setQuestions(res.data?.data || res.data || []);
    } catch {
      setQuestions([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchQuestions(); }, [filters]);

  const resetForm = () => {
    setForm({
      question_text: '', question_type: 'mcq',
      options: [{ text: '', correct: false }],
      points: 1, category: '', difficulty: 'medium', course_id: '',
    });
    setEditing(null);
  };

  const handleEdit = (q) => {
    setEditing(q);
    setForm({
      question_text: q.question_text,
      question_type: q.question_type || 'mcq',
      options: (q.options?.length ? q.options : [{ text: '', correct: false }]).map(o =>
        typeof o === 'string' ? { text: o, correct: false } : o
      ),
      points: q.points || 1,
      category: q.category || '',
      difficulty: q.difficulty || 'medium',
      course_id: q.course_id || '',
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.question_text.trim()) { toast.error('Question text is required'); return; }
    if (form.question_type === 'mcq' && form.options.some(o => !o.text.trim())) {
      toast.error('All options must have text'); return;
    }
    setSaving(true);
    try {
      const payload = { ...form, options: form.question_type === 'mcq' ? form.options : [] };
      if (editing) {
        await api.put(`/question-bank/${editing.id}`, payload);
        toast.success('Question updated');
      } else {
        await api.post('/question-bank', payload);
        toast.success('Question created');
      }
      setShowForm(false);
      resetForm();
      fetchQuestions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!showDelete) return;
    try {
      await api.delete(`/question-bank/${showDelete.id}`);
      toast.success('Question deleted');
      fetchQuestions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleOptionChange = (i, val) => {
    const updated = [...form.options];
    updated[i] = { ...updated[i], text: val };
    setForm({ ...form, options: updated });
  };

  const handleCorrectToggle = (i) => {
    const updated = form.options.map((o, idx) => ({ ...o, correct: idx === i }));
    setForm({ ...form, options: updated });
  };

  const addOption = () => {
    setForm({ ...form, options: [...form.options, { text: '', correct: false }] });
  };

  const removeOption = (i) => {
    if (form.options.length <= 1) return;
    setForm({ ...form, options: form.options.filter((_, idx) => idx !== i) });
  };

  const handleImport = async () => {
    if (!showImport) return;
    try {
      await api.post(`/question-bank/${showImport.id}/import`, { target: showImport.target });
      toast.success('Question imported');
      setShowImport(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Import failed');
    }
  };

  const filtered = questions.filter(q => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (q.question_text || '').toLowerCase().includes(s) || (q.category || '').toLowerCase().includes(s);
  });

  const columns = [
    { key: 'question_text', label: 'Question', sortable: true, render: (r) => (
      <div className="max-w-md truncate">{r.question_text}</div>
    )},
    { key: 'question_type', label: 'Type', sortable: true, render: (r) => (
      <StatusBadge status={r.question_type === 'true_false' ? 'True/False' : r.question_type?.toUpperCase() || 'MCQ'} />
    )},
    { key: 'difficulty', label: 'Difficulty', sortable: true, render: (r) => (
      <StatusBadge status={r.difficulty || 'medium'} />
    )},
    { key: 'points', label: 'Points', sortable: true },
    { key: 'category', label: 'Category', sortable: true, render: (r) => r.category || '-' },
    { key: 'actions', label: '', render: (r) => canManage ? (
      <div className="flex items-center gap-1">
        <button onClick={() => handleEdit(r)} className="p-1.5 text-gray-400 hover:text-primary-600">
          <Edit2 className="w-4 h-4" />
        </button>
        <button onClick={() => setShowDelete(r)} className="p-1.5 text-gray-400 hover:text-red-600">
          <Trash2 className="w-4 h-4" />
        </button>
        <button onClick={() => setShowImport(r)} className="p-1.5 text-gray-400 hover:text-purple-600">
          <Copy className="w-4 h-4" />
        </button>
      </div>
    ) : null },
  ];

  return (
    <div>
      <PageHeader
        title="Question Bank"
        actions={canManage ? [{ icon: Plus, label: 'New Question', onClick: () => { resetForm(); setShowForm(true); }, variant: 'primary' }] : []}
      />

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <SearchInput value={search} onChange={setSearch} placeholder="Search questions..." />
        </div>
        <select value={filters.type} onChange={e => setFilters({ ...filters, type: e.target.value })} className="input-field sm:w-40">
          <option value="">All Types</option>
          <option value="mcq">MCQ</option>
          <option value="true_false">True/False</option>
          <option value="essay">Essay</option>
        </select>
        <select value={filters.difficulty} onChange={e => setFilters({ ...filters, difficulty: e.target.value })} className="input-field sm:w-40">
          <option value="">All Difficulties</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {!loading && filtered.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No questions found"
          description={search || filters.type || filters.difficulty ? 'Try different filters' : 'Question bank is empty.'}
          action={canManage ? { label: 'Create Question', onClick: () => { resetForm(); setShowForm(true); } } : undefined}
        />
      ) : (
        <DataTable columns={columns} data={filtered} loading={loading} sortable />
      )}

      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); resetForm(); }}
        title={editing ? 'Edit Question' : 'New Question'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Question Text *</label>
            <textarea value={form.question_text} onChange={e => setForm({ ...form, question_text: e.target.value })}
              rows={3} className="input-field" placeholder="Enter the question" />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <label className="label">Type</label>
              <select value={form.question_type} onChange={e => setForm({ ...form, question_type: e.target.value, options: e.target.value === 'true_false'
                ? [{ text: 'True', correct: false }, { text: 'False', correct: false }] : e.target.value === 'essay' ? [] : [{ text: '', correct: false }]
              })} className="input-field">
                <option value="mcq">Multiple Choice</option>
                <option value="true_false">True/False</option>
                <option value="essay">Essay</option>
              </select>
            </div>
            <div>
              <label className="label">Difficulty</label>
              <select value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })} className="input-field">
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </div>
            <div>
              <label className="label">Points</label>
              <input type="number" min={1} value={form.points} onChange={e => setForm({ ...form, points: parseInt(e.target.value) || 1 })} className="input-field" />
            </div>
          </div>
          <div>
            <label className="label">Category</label>
            <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input-field" placeholder="e.g. Algebra, Grammar" />
          </div>

          {form.question_type === 'mcq' && (
            <div>
              <label className="label">Options</label>
              <div className="space-y-2">
                {form.options.map((opt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input type="radio" name="correct-option" checked={opt.correct}
                      onChange={() => handleCorrectToggle(i)} className="text-primary-600 focus:ring-primary-500" />
                    <input value={opt.text} onChange={e => handleOptionChange(i, e.target.value)}
                      className="input-field flex-1" placeholder={`Option ${i + 1}`} />
                    {form.options.length > 1 && (
                      <button type="button" onClick={() => removeOption(i)} className="text-gray-400 hover:text-red-600 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <button type="button" onClick={addOption} className="text-sm text-primary-600 hover:text-primary-700 mt-2">
                + Add Option
              </button>
            </div>
          )}

          {form.question_type === 'true_false' && (
            <div className="text-sm text-gray-500">True/False options will be auto-generated.</div>
          )}

          {form.question_type === 'essay' && (
            <div className="text-sm text-gray-500">Essay question - no predefined options.</div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => { setShowForm(false); resetForm(); }} className="btn-secondary text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary text-sm flex items-center gap-1">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              {editing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={!!showDelete}
        onClose={() => setShowDelete(null)}
        onConfirm={handleDelete}
        title="Delete Question"
        message="Are you sure you want to delete this question? This action cannot be undone."
        confirmLabel="Delete"
        variant="danger"
      />

      <Modal isOpen={!!showImport} onClose={() => setShowImport(null)} title="Import Question" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Import this question to a quiz or exam:</p>
          <div className="flex gap-3">
            <button onClick={() => setShowImport({ ...showImport, target: 'quiz' })} className="btn-primary text-sm flex-1">Quiz</button>
            <button onClick={() => setShowImport({ ...showImport, target: 'exam' })} className="btn-secondary text-sm flex-1">Exam</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
