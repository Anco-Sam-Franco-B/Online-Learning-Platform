import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Plus, Edit, Trash2, Loader2 } from 'lucide-react';
import { courseService } from '../../services/courseService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function CourseList() {
  const user = useAuthStore(s => s.user);
  const role = user?.roles?.[0] || 'student';
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchCourses() {
    setLoading(true);
    try {
      const res = await courseService.list();
      setCourses(res.data || []);
    } catch {
      setCourses([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchCourses(); }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this course?')) return;
    try {
      await courseService.remove(id);
      toast.success('Course deleted');
      fetchCourses();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;

  const canManage = role === 'super_admin' || role === 'admin' || role === 'teacher';

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Courses</h1>
        {canManage && (
          <Link to={`/${role}/courses/create`} className="btn-primary flex items-center gap-2 text-sm">
            <Plus className="w-4 h-4" /> New Course
          </Link>
        )}
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No courses yet</p>
          {canManage && (
            <Link to={`/${role}/courses/create`} className="btn-primary inline-flex items-center gap-2 mt-4">
              <Plus className="w-4 h-4" /> Create First Course
            </Link>
          )}
        </div>
      ) : (
        <div className="grid gap-4">
          {courses.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="card flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <Link to={canManage ? `/${role}/courses/${course.id}` : `/courses/${course.slug}`}
                    className="text-lg font-semibold text-gray-900 dark:text-white hover:text-primary-600">
                    {course.title}
                  </Link>
                  <p className="text-sm text-gray-500">{course.category_name || 'Uncategorized'} — {course.status || 'draft'}</p>
                </div>
              </div>
              {canManage && (
                <div className="flex items-center gap-2">
                  <Link to={`/${role}/courses/${course.id}`} className="p-2 text-gray-400 hover:text-primary-600">
                    <Edit className="w-4 h-4" />
                  </Link>
                  <button onClick={() => handleDelete(course.id)} className="p-2 text-gray-400 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
