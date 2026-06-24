import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlayCircle, Clock, Users, Award, Star, CheckCircle, Loader2 } from 'lucide-react';
import { courseService } from '../../services/courseService';
import useAuthStore from '../../store/authStore';

export default function CourseDetail() {
  const { slug } = useParams();
  const { isAuthenticated } = useAuthStore();
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const res = await courseService.getBySlug(slug);
        setCourse(res.data);
        try {
          const modRes = await courseService.getModules(res.data.id);
          setModules(modRes.data || []);
        } catch {
          setModules([]);
        }
      } catch {
        try {
          const res = await courseService.getById(slug);
          setCourse(res.data);
        } catch (err) {
          setError(err.response?.data?.message || 'Course not found');
        }
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [slug]);

  if (loading) {
    return <div className="min-h-screen pt-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>;
  }

  if (error || !course) {
    return (
      <div className="min-h-screen pt-20 text-center px-4">
        <p className="text-red-500 text-lg mb-4">{error || 'Course not found'}</p>
        <Link to="/courses" className="btn-primary">Back to Courses</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-16">
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-16">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              {course.category_name && (
                <span className="badge bg-white/20 text-white">{course.category_name}</span>
              )}
              <span className="badge bg-white/20 text-white">{course.level || 'All Levels'}</span>
            </div>
            <h1 className="text-4xl font-bold mb-4">{course.title}</h1>
            <p className="text-xl text-primary-100 mb-6 max-w-2xl">{course.description}</p>
            <div className="flex flex-wrap items-center gap-6 text-sm text-primary-100">
              {course.rating && (
                <span className="flex items-center gap-2"><Star className="w-4 h-4" /> {course.rating}</span>
              )}
              <span className="flex items-center gap-2"><Users className="w-4 h-4" /> {course.enrollment_count || 0} students</span>
              <span className="flex items-center gap-2"><PlayCircle className="w-4 h-4" /> {modules.length} modules</span>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {course.description && (
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} className="card">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">About This Course</h2>
                <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{course.description}</p>
              </motion.div>
            )}

            {modules.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} className="card">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Course Content</h2>
                {modules.map((mod, i) => (
                  <div key={mod.id} className="border-b border-gray-100 dark:border-gray-700 last:border-0 py-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm text-primary-600 font-medium">Module {i + 1}</span>
                        <h3 className="font-medium text-gray-900 dark:text-white">{mod.title}</h3>
                        {mod.description && (
                          <p className="text-sm text-gray-500 mt-1">{mod.description}</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <div className="h-48 bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/20 dark:to-secondary-900/20 rounded-lg mb-4 flex items-center justify-center">
                <PlayCircle className="w-16 h-16 text-primary-600 dark:text-primary-400" />
              </div>
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {course.price ? `$${parseFloat(course.price).toFixed(2)}` : 'Free'}
              </div>
              {isAuthenticated ? (
                <button className="btn-primary w-full text-center mb-3">Enroll Now</button>
              ) : (
                <>
                  <Link to="/register" className="btn-primary w-full block text-center mb-3">Enroll Now</Link>
                  <Link to="/login" className="btn-outline w-full block text-center text-sm">Sign In</Link>
                </>
              )}
              <hr className="my-6 border-gray-100 dark:border-gray-700" />
              <div className="space-y-3 text-sm text-gray-600 dark:text-gray-300">
                <div className="flex items-center justify-between">
                  <span>Modules</span>
                  <span className="font-medium">{modules.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Level</span>
                  <span className="font-medium">{course.level || 'All Levels'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Certificate</span>
                  <span className="font-medium text-green-600">Yes</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
