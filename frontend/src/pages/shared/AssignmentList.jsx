import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Plus, Edit, Trash2, Upload, Loader2, ArrowLeft, CheckCircle, XCircle, Award } from 'lucide-react';
import { assignmentService } from '../../services/assignmentService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function AssignmentList() {
  const { courseId } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [submitText, setSubmitText] = useState('');
  const [submitFile, setSubmitFile] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [grades, setGrades] = useState({});

  const canManage = role === 'super_admin' || role === 'admin' || role === 'teacher';

  async function fetchAssignments() {
    setLoading(true);
    try {
      const res = await assignmentService.listByCourse(courseId);
      setAssignments(res.data || []);
    } catch {
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchAssignments(); }, [courseId]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this assignment?')) return;
    try {
      await assignmentService.remove(id);
      toast.success('Assignment deleted');
      fetchAssignments();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const openSubmission = async (assignment) => {
    setSelectedAssignment(assignment);
    if (canManage) {
      try {
        const res = await assignmentService.getSubmissions(assignment.id);
        setSubmissions(res.data || []);
      } catch {
        setSubmissions([]);
      }
    }
    setShowModal(true);
    setSubmitText('');
    setSubmitFile('');
  };

  const handleSubmitAssignment = async () => {
    if (!submitText.trim() && !submitFile.trim()) {
      toast.error('Please provide text or a file URL');
      return;
    }
    setSubmitting(true);
    try {
      await assignmentService.submit(selectedAssignment.id, { text: submitText, file_url: submitFile });
      toast.success('Assignment submitted');
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleGrade = async (submissionId, score) => {
    if (score === '' || score === undefined) return;
    try {
      await assignmentService.grade(selectedAssignment.id, submissionId, { score: parseInt(score) });
      toast.success('Grade saved');
      const res = await assignmentService.getSubmissions(selectedAssignment.id);
      setSubmissions(res.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Grade failed');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to={`/${role}/courses/${courseId}`} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Assignments</h1>
        </div>
        {canManage && (
          <Link to={`/${role}/courses/${courseId}/assignments/create`} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> New Assignment
          </Link>
        )}
      </div>

      {assignments.length === 0 ? (
        <div className="text-center py-20">
          <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No assignments yet</p>
          {canManage && (
            <Link to={`/${role}/courses/${courseId}/assignments/create`} className="btn-primary inline-flex items-center gap-2 mt-4">
              <Plus className="w-4 h-4" /> Create First Assignment
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {assignments.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card flex items-center justify-between"
            >
              <div className="flex items-center gap-4 flex-1">
                <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary-600" />
                </div>
                <div className="flex-1">
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">{a.title}</p>
                  <p className="text-sm text-gray-500">
                    Max score: {a.max_score || 100} &middot; Due: {a.due_date ? new Date(a.due_date).toLocaleDateString() : 'No due date'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {canManage ? (
                  <>
                    <Link to={`/${role}/courses/${courseId}/assignments/${a.id}/edit`} className="p-2 text-gray-400 hover:text-primary-600">
                      <Edit className="w-4 h-4" />
                    </Link>
                    <button onClick={() => handleDelete(a.id)} className="p-2 text-gray-400 hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => openSubmission(a)} className="btn-secondary text-sm flex items-center gap-1">
                      <Award className="w-4 h-4" /> Submissions
                    </button>
                  </>
                ) : (
                  <button onClick={() => openSubmission(a)} className="btn-primary text-sm flex items-center gap-1">
                    <Upload className="w-4 h-4" /> Submit
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {showModal && selectedAssignment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">{selectedAssignment.title}</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
            </div>
            <p className="text-sm text-gray-500 mb-4">{selectedAssignment.description}</p>

            {canManage ? (
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-4">Submissions ({submissions.length})</h3>
                {submissions.length === 0 ? (
                  <p className="text-gray-500 text-sm">No submissions yet.</p>
                ) : (
                  <div className="space-y-3">
                    {submissions.map(sub => (
                      <div key={sub.id} className="p-4 border border-gray-200 dark:border-gray-600 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-sm text-gray-900 dark:text-white">
                            {sub.student?.first_name} {sub.student?.last_name}
                          </span>
                          {sub.score !== null && sub.score !== undefined ? (
                            <span className="badge-success text-sm">Score: {sub.score}/{selectedAssignment.max_score || 100}</span>
                          ) : (
                            <span className="badge-warning text-sm">Not graded</span>
                          )}
                        </div>
                        {sub.text && <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{sub.text}</p>}
                        {sub.file_url && (
                          <a href={sub.file_url} target="_blank" rel="noopener noreferrer" className="text-sm text-primary-600 hover:underline flex items-center gap-1 mb-3">
                            <FileText className="w-3 h-3" /> View Attachment
                          </a>
                        )}
                        {sub.score === null && (
                          <div className="flex items-center gap-2">
                            <input type="number" placeholder="Score" className="input-field text-sm w-24"
                              onKeyDown={e => { if (e.key === 'Enter') handleGrade(sub.id, e.target.value); }} />
                            <button onClick={e => handleGrade(sub.id, e.target.previousElementSibling?.value)} className="btn-primary text-sm">Grade</button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="label">Your Answer</label>
                  <textarea value={submitText} onChange={e => setSubmitText(e.target.value)} rows={4} className="input-field" placeholder="Write your answer..." />
                </div>
                <div>
                  <label className="label">File URL (optional)</label>
                  <input value={submitFile} onChange={e => setSubmitFile(e.target.value)} className="input-field" placeholder="https://..." />
                </div>
                <button onClick={handleSubmitAssignment} disabled={submitting} className="btn-primary flex items-center gap-2">
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Submit Assignment
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
