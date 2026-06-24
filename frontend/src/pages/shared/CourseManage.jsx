import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Edit, Trash2, Loader2, ArrowLeft, FileText, ChevronDown, ChevronUp } from 'lucide-react';
import { courseService, moduleService, lessonService } from '../../services/courseService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function CourseManage() {
  const { id } = useParams();
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'teacher';
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedModule, setExpandedModule] = useState(null);
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [newLesson, setNewLesson] = useState({ moduleId: null, title: '', content_type: 'video', duration: '' });
  const [addingModule, setAddingModule] = useState(false);
  const [lessons, setLessons] = useState({});

  useEffect(() => {
    async function fetchData() {
      try {
        const c = await courseService.getById(id);
        setCourse(c.data);
        const m = await courseService.getModules(id);
        setModules(m.data || []);
      } catch {
        toast.error('Failed to load course');
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  async function fetchLessons(moduleId) {
    try {
      const res = await lessonService.list(moduleId);
      setLessons(l => ({ ...l, [moduleId]: res.data || [] }));
    } catch {
      setLessons(l => ({ ...l, [moduleId]: [] }));
    }
  }

  function toggleModule(modId) {
    if (expandedModule === modId) {
      setExpandedModule(null);
    } else {
      setExpandedModule(modId);
      fetchLessons(modId);
    }
  }

  async function addModule() {
    if (!newModuleTitle.trim()) return;
    try {
      const res = await courseService.addModule(id, { title: newModuleTitle });
      setModules([...modules, res.data]);
      setNewModuleTitle('');
      setAddingModule(false);
      toast.success('Module added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add module');
    }
  }

  async function deleteModule(moduleId) {
    if (!confirm('Delete this module and its lessons?')) return;
    try {
      await moduleService.remove(moduleId);
      setModules(modules.filter(m => m.id !== moduleId));
      toast.success('Module deleted');
    } catch {
      toast.error('Failed to delete module');
    }
  }

  async function addLesson(moduleId) {
    if (!newLesson.title.trim()) return;
    try {
      const res = await lessonService.create(moduleId, {
        title: newLesson.title,
        content_type: newLesson.content_type,
        duration: newLesson.duration ? parseInt(newLesson.duration) : null,
      });
      setLessons(l => ({ ...l, [moduleId]: [...(l[moduleId] || []), res.data] }));
      setNewLesson({ moduleId: null, title: '', content_type: 'video', duration: '' });
      toast.success('Lesson added');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add lesson');
    }
  }

  async function deleteLesson(lessonId, moduleId) {
    if (!confirm('Delete this lesson?')) return;
    try {
      await lessonService.remove(lessonId);
      setLessons(l => ({ ...l, [moduleId]: (l[moduleId] || []).filter(ls => ls.id !== lessonId) }));
      toast.success('Lesson deleted');
    } catch {
      toast.error('Failed to delete lesson');
    }
  }

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;
  if (!course) return <div className="text-center py-20 text-gray-500">Course not found</div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to={`/${role}/courses`} className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></Link>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{course.title}</h1>
            <p className="text-sm text-gray-500">{course.status} — {modules.length} modules</p>
          </div>
        </div>
        <Link to={`/${role}/courses/${id}/edit`} className="btn-secondary flex items-center gap-2 text-sm">
          <Edit className="w-4 h-4" /> Edit Course
        </Link>
      </div>

      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Modules & Lessons</h2>
          <button onClick={() => setAddingModule(true)} className="btn-primary text-sm flex items-center gap-1">
            <Plus className="w-4 h-4" /> Module
          </button>
        </div>

        {addingModule && (
          <div className="flex gap-2 mb-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
            <input value={newModuleTitle} onChange={e => setNewModuleTitle(e.target.value)}
              placeholder="Module title" className="input-field flex-1" autoFocus
              onKeyDown={e => e.key === 'Enter' && addModule()} />
            <button onClick={addModule} className="btn-primary text-sm">Add</button>
            <button onClick={() => { setAddingModule(false); setNewModuleTitle(''); }} className="btn-secondary text-sm">Cancel</button>
          </div>
        )}

        {modules.length === 0 && !addingModule && (
          <p className="text-sm text-gray-500 py-4 text-center">No modules yet. Add your first module.</p>
        )}

        <div className="space-y-3">
          {modules.map((mod, i) => (
            <div key={mod.id} className="border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
              <button onClick={() => toggleModule(mod.id)}
                className="w-full flex items-center justify-between p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 text-left">
                <div className="flex items-center gap-3">
                  <BookOpen className="w-5 h-5 text-primary-600" />
                  <div>
                    <span className="text-sm text-gray-500">Module {i + 1}</span>
                    <h3 className="font-medium text-gray-900 dark:text-white">{mod.title}</h3>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={(e) => { e.stopPropagation(); deleteModule(mod.id); }}
                    className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                  {expandedModule === mod.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </div>
              </button>

              {expandedModule === mod.id && (
                <div className="border-t border-gray-200 dark:border-gray-600 p-4 bg-gray-50 dark:bg-gray-800/50">
                  <div className="space-y-2 mb-4">
                    {(lessons[mod.id] || []).map(lesson => (
                      <div key={lesson.id} className="flex items-center justify-between p-2 bg-white dark:bg-gray-700 rounded">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-400" />
                          <span className="text-sm text-gray-800 dark:text-gray-200">{lesson.title}</span>
                          <span className="text-xs text-gray-400">{lesson.content_type}</span>
                        </div>
                        <button onClick={() => deleteLesson(lesson.id, mod.id)}
                          className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input value={newLesson.moduleId === mod.id ? newLesson.title : ''}
                      onChange={e => setNewLesson({ ...newLesson, moduleId: mod.id, title: e.target.value })}
                      placeholder="Lesson title" className="input-field flex-1 text-sm"
                      onKeyDown={e => e.key === 'Enter' && addLesson(mod.id)} />
                    <select value={newLesson.moduleId === mod.id ? newLesson.content_type : 'video'}
                      onChange={e => setNewLesson({ ...newLesson, moduleId: mod.id, content_type: e.target.value })}
                      className="input-field w-24 text-sm">
                      <option value="video">Video</option>
                      <option value="document">Document</option>
                      <option value="quiz">Quiz</option>
                    </select>
                    <input value={newLesson.moduleId === mod.id ? newLesson.duration : ''}
                      onChange={e => setNewLesson({ ...newLesson, moduleId: mod.id, duration: e.target.value })}
                      placeholder="Min" className="input-field w-16 text-sm" />
                    <button onClick={() => addLesson(mod.id)} className="btn-primary text-sm px-3">+</button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
