import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Loader2, ArrowLeft, HelpCircle } from 'lucide-react';
import { quizService } from '../../services/quizService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const initialQuestion = {
  question_text: '',
  question_type: 'mcq',
  points: 1,
  options: ['', ''],
};

export default function QuizManage() {
  const { courseId, quizId } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [form, setForm] = useState({ ...initialQuestion });

  useEffect(() => {
    async function init() {
      try {
        const q = await quizService.getById(quizId);
        setQuiz(q.data);
        const qs = await quizService.getQuestions(quizId);
        setQuestions(qs.data || []);
      } catch {
        toast.error('Failed to load quiz');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [quizId]);

  function resetForm() {
    setForm({ ...initialQuestion });
    setEditingQuestion(null);
    setShowForm(false);
  }

  function editQuestion(q) {
    setForm({
      question_text: q.question_text || '',
      question_type: q.question_type || 'mcq',
      points: q.points ?? 1,
      options: q.options?.length ? [...q.options] : ['', ''],
    });
    setEditingQuestion(q);
    setShowForm(true);
  }

  function addOption() {
    setForm(f => ({ ...f, options: [...f.options, ''] }));
  }

  function removeOption(idx) {
    if (form.options.length <= 2) return;
    setForm(f => ({ ...f, options: f.options.filter((_, i) => i !== idx) }));
  }

  function setOption(idx, value) {
    const opts = [...form.options];
    opts[idx] = value;
    setForm(f => ({ ...f, options: opts }));
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.question_text.trim()) {
      toast.error('Question text is required');
      return;
    }
    const data = {
      question_text: form.question_text,
      question_type: form.question_type,
      points: parseInt(form.points) || 1,
    };
    if (form.question_type === 'mcq') {
      data.options = form.options.filter(o => o.trim() !== '');
      if (data.options.length < 2) {
        toast.error('MCQ requires at least 2 options');
        return;
      }
    }
    try {
      if (editingQuestion) {
        await quizService.updateQuestion(editingQuestion.id, data);
        toast.success('Question updated');
      } else {
        await quizService.addQuestion(quizId, data);
        toast.success('Question added');
      }
      resetForm();
      const qs = await quizService.getQuestions(quizId);
      setQuestions(qs.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save question');
    }
  };

  const handleDelete = async (questionId) => {
    if (!confirm('Delete this question?')) return;
    try {
      await quizService.removeQuestion(questionId);
      setQuestions(questions.filter(q => q.id !== questionId));
      toast.success('Question deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  if (!quiz) return <div className="text-center py-20 text-gray-500">Quiz not found</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to={`/${role}/courses/${courseId}/quizzes`} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{quiz.title}</h1>
            <p className="text-sm text-gray-500">{questions.length} questions</p>
          </div>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Add Question
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card mb-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {editingQuestion ? 'Edit Question' : 'New Question'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Question Text *</label>
              <textarea value={form.question_text} onChange={e => setForm(f => ({ ...f, question_text: e.target.value }))} rows={3} className="input-field" required />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label">Type</label>
                <select value={form.question_type} onChange={e => setForm(f => ({ ...f, question_type: e.target.value }))} className="input-field">
                  <option value="mcq">Multiple Choice</option>
                  <option value="true_false">True / False</option>
                  <option value="essay">Essay</option>
                </select>
              </div>
              <div>
                <label className="label">Points</label>
                <input type="number" min="1" value={form.points} onChange={e => setForm(f => ({ ...f, points: e.target.value }))} className="input-field" />
              </div>
            </div>

            {form.question_type === 'mcq' && (
              <div>
                <label className="label">Options</label>
                <div className="space-y-2">
                  {form.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input value={opt} onChange={e => setOption(idx, e.target.value)} placeholder={`Option ${idx + 1}`} className="input-field flex-1" />
                      {form.options.length > 2 && (
                        <button type="button" onClick={() => removeOption(idx)} className="p-1 text-gray-400 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={addOption} className="text-sm text-primary-600 hover:text-primary-700 mt-2">
                  + Add option
                </button>
              </div>
            )}

            <div className="flex justify-end gap-3">
              <button type="button" onClick={resetForm} className="btn-secondary text-sm">Cancel</button>
              <button type="submit" className="btn-primary text-sm">
                {editingQuestion ? 'Update Question' : 'Add Question'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {questions.length === 0 ? (
        <div className="text-center py-20">
          <HelpCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No questions yet</p>
          <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary inline-flex items-center gap-2 mt-4">
            <Plus className="w-4 h-4" /> Add First Question
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-medium text-gray-500">Q{i + 1}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      q.question_type === 'mcq' ? 'badge-info' : q.question_type === 'true_false' ? 'badge-warning' : 'badge-success'
                    }`}>
                      {q.question_type === 'mcq' ? 'MCQ' : q.question_type === 'true_false' ? 'T/F' : 'Essay'}
                    </span>
                    <span className="badge-info text-xs">{q.points || 1} pt</span>
                  </div>
                  <p className="text-gray-900 dark:text-white">{q.question_text}</p>
                  {q.question_type === 'mcq' && q.options?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {q.options.map((opt, oi) => (
                        <span key={oi} className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-gray-600 dark:text-gray-300">
                          {opt}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-1 ml-4">
                  <button onClick={() => editQuestion(q)} className="p-2 text-gray-400 hover:text-primary-600">
                    <Edit className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(q.id)} className="p-2 text-gray-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
