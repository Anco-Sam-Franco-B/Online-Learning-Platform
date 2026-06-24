import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowLeft, CheckCircle, XCircle, Clock } from 'lucide-react';
import { quizService } from '../../services/quizService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function TakeQuiz() {
  const { courseId, quizId } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [attempt, setAttempt] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    async function init() {
      try {
        const res = await quizService.getById(quizId);
        setQuiz(res.data);
        const startRes = await quizService.startAttempt(quizId);
        setAttempt(startRes.data);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to load quiz');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [quizId]);

  const questions = quiz?.questions || [];
  const current = questions[currentIdx];

  const handleAnswer = (questionId, value) => {
    setAnswers(prev => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async () => {
    if (!confirm('Submit all answers?')) return;
    setSubmitting(true);
    try {
      const res = await quizService.submitAttempt(quizId, attempt.id, { answers });
      setResult(res.data);
      toast.success('Quiz submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  if (result) {
    const passed = result.score >= (quiz.passing_score || 0);
    return (
      <div className="max-w-2xl mx-auto">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card text-center py-10">
          {passed ? (
            <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
          ) : (
            <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
          )}
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            {passed ? 'Passed!' : 'Failed'}
          </h1>
          <p className="text-gray-500 mb-6">{quiz.title}</p>
          <div className="text-5xl font-bold text-primary-600 mb-2">{Math.round(result.score)}%</div>
          <p className="text-sm text-gray-500 mb-6">Passing score: {quiz.passing_score}%</p>
          {result.correct_count !== undefined && (
            <p className="text-sm text-gray-500">
              {result.correct_count} / {result.total_questions} correct
            </p>
          )}
          <Link to={`/${role}/courses/${courseId}/quizzes`} className="btn-primary inline-flex items-center gap-2 mt-6">
            <ArrowLeft className="w-4 h-4" /> Back to Quizzes
          </Link>
        </motion.div>
      </div>
    );
  }

  if (!quiz) return <div className="text-center py-20 text-gray-500">Quiz not found</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <Link to={`/${role}/courses/${courseId}/quizzes`} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{quiz.title}</h1>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Clock className="w-4 h-4" /> {quiz.time_limit_minutes} min
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        {questions.map((_, i) => (
          <button key={i} onClick={() => setCurrentIdx(i)}
            className={`w-8 h-8 rounded-full text-xs font-medium transition-colors ${
              i === currentIdx ? 'bg-primary-600 text-white' : answers[questions[i]?.id] ? 'bg-primary-100 text-primary-700' : 'bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300'
            }`}>
            {i + 1}
          </button>
        ))}
      </div>

      {current && (
        <motion.div key={current.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card">
          <p className="text-sm text-gray-500 mb-1">Question {currentIdx + 1} of {questions.length}</p>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">{current.question_text}</h2>

          {current.question_type === 'mcq' && (
            <div className="space-y-3">
              {current.options?.map((opt, oi) => (
                <label key={oi} className={`block p-3 rounded-lg border cursor-pointer transition-colors ${
                  answers[current.id] === opt ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                }`}>
                  <div className="flex items-center gap-3">
                    <input type="radio" name={`q-${current.id}`} value={opt} checked={answers[current.id] === opt} onChange={() => handleAnswer(current.id, opt)} className="text-primary-600 focus:ring-primary-500" />
                    <span className="text-gray-800 dark:text-gray-200">{opt}</span>
                  </div>
                </label>
              ))}
            </div>
          )}

          {current.question_type === 'true_false' && (
            <div className="flex gap-4">
              {['True', 'False'].map(opt => (
                <label key={opt} className={`flex-1 p-4 rounded-lg border cursor-pointer text-center transition-colors ${
                  answers[current.id] === opt ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-600 hover:border-gray-300'
                }`}>
                  <div className="flex items-center justify-center gap-2">
                    <input type="radio" name={`q-${current.id}`} value={opt} checked={answers[current.id] === opt} onChange={() => handleAnswer(current.id, opt)} className="text-primary-600 focus:ring-primary-500" />
                    <span className="text-gray-800 dark:text-gray-200 font-medium">{opt}</span>
                  </div>
                </label>
              ))}
            </div>
          )}

          {current.question_type === 'essay' && (
            <textarea value={answers[current.id] || ''} onChange={e => handleAnswer(current.id, e.target.value)}
              placeholder="Write your answer..." rows={6} className="input-field" />
          )}
        </motion.div>
      )}

      <div className="flex items-center justify-between mt-6">
        <button onClick={() => setCurrentIdx(i => Math.max(0, i - 1))} disabled={currentIdx === 0} className="btn-secondary text-sm disabled:opacity-50">
          Previous
        </button>
        <span className="text-sm text-gray-500">{Object.keys(answers).length} / {questions.length} answered</span>
        {currentIdx < questions.length - 1 ? (
          <button onClick={() => setCurrentIdx(i => Math.min(questions.length - 1, i + 1))} className="btn-primary text-sm">
            Next
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={submitting} className="btn-primary text-sm flex items-center gap-1">
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Submit
          </button>
        )}
      </div>
    </div>
  );
}
