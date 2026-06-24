import { motion } from 'framer-motion';
import { Search, BookOpen, Filter, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { courseService } from '../../services/courseService';

export default function CourseCatalog() {
  const [search, setSearch] = useState('');
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCourses() {
      setLoading(true);
      setError(null);
      try {
        const res = await courseService.list({ search: search || undefined });
        setCourses(res.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load courses');
        setCourses([]);
      } finally {
        setLoading(false);
      }
    }
    fetchCourses();
  }, [search]);

  return (
    <div className="min-h-screen pt-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Browse Courses</h1>
          <p className="text-gray-500 dark:text-gray-400">Discover courses that match your learning goals.</p>
        </motion.div>

        <div className="flex gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..."
              className="input-field pl-10"
            />
          </div>
          <button className="btn-secondary flex items-center gap-2">
            <Filter className="w-4 h-4" /> Filters
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
          </div>
        ) : error ? (
          <div className="text-center py-20">
            <p className="text-red-500 mb-4">{error}</p>
            <button onClick={() => window.location.reload()} className="btn-primary">Try Again</button>
          </div>
        ) : courses.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 dark:text-gray-400 text-lg">No courses found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {courses.map((course) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                className="card-hover"
              >
                <div className="h-48 bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-lg mb-4 flex items-center justify-center">
                  <BookOpen className="w-12 h-12 text-primary-600 dark:text-primary-400" />
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge-info">{course.level || 'All Levels'}</span>
                  {course.rating && (
                    <span className="text-sm text-gray-500">{course.rating} ★</span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{course.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  {course.teacher_name ? `by ${course.teacher_name}` : ''}
                </p>
                <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <span>{course.module_count || 0} modules</span>
                  <span>{course.enrollment_count || 0} students</span>
                </div>
                <Link to={`/courses/${course.slug || course.id}`} className="btn-primary w-full text-center block text-sm">
                  View Course
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
