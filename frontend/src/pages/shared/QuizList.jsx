import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Plus, Edit, Trash2, Play, Loader2, ArrowLeft } from 'lucide-react';
import { quizService } from '../../services/quizService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function QuizList() {
  const { courseId } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);

  const canManage = role === 'super_admin' || role === 'admin' || role === 'teacher';

  async function fetchQuizzes() {
    setLoading(true);
    try {
      const res = await quizService.listByCourse(courseId);
      setQuizzes(res.data || []);
    } catch {
      setQuizzes([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchQuizzes(); }, [courseId]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this quiz?')) return;
    try {
      await quizService.remove(id);
      toast.success('Quiz deleted');
      fetchQuizzes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to={`/${role}/courses/${courseId}`} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quizzes</h1>
        </div>
        {canManage && (
          <Link to={`/${role}/courses/${courseId}/quizzes/create`} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> New Quiz
          </Link>
        )}
      </div>

      {quizzes.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No quizzes yet</p>
          {canManage && (
            <Link to={`/${role}/courses/${courseId}/quizzes/create`} className="btn-primary inline-flex items-center gap-2 mt-4">
              <Plus className="w-4 h-4" /> Create First Quiz
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {quizzes.map((quiz, i) => (
            <motion.div
              key={quiz.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{quiz.title}</p>
                  <p className="text-sm text-gray-500">
                    {quiz.questions_count || 0} questions &middot; {quiz.time_limit_minutes || 0} min &middot;
                    Passing: {quiz.passing_score || 0}%
                    {quiz.max_attempts ? <span className="ml-2"> &middot; Max: {quiz.max_attempts}</span> : null}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {canManage ? (
                  <>
                    <Link to={`/${role}/courses/${courseId}/quizzes/${quiz.id}/manage`} className="p-2 text-gray-400 hover:text-primary-600" title="Manage Questions">
                      <FileText className="w-4 h-4" />
                    </Link>
                    <Link to={`/${role}/courses/${courseId}/quizzes/${quiz.id}/edit`} className="p-2 text-gray-400 hover:text-primary-600">
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button onClick={() => handleDelete(quiz.id)} className="p-2 text-gray-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                ) : (
                  <Link to={`/${role}/courses/${courseId}/quizzes/${quiz.id}/take`} className="btn-primary text-sm flex items-center gap-1">
                    <Play className="w-4 h-4" /> Start
                  </Link>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
