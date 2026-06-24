import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  BookOpen, GraduationCap, Users, Award, ArrowRight,
  PlayCircle, FileText, CheckCircle, Star,
} from 'lucide-react';

export default function Landing() {
  const features = [
    { icon: BookOpen, title: 'Interactive Courses', desc: 'Engaging multimedia content with video, quizzes, and assignments.' },
    { icon: Users, title: 'Expert Teachers', desc: 'Learn from qualified instructors with real-world experience.' },
    { icon: Award, title: 'Certificates', desc: 'Earn verified certificates upon course completion.' },
    { icon: GraduationCap, title: 'Track Progress', desc: 'Monitor your learning journey with detailed analytics.' },
  ];

  return (
    <div className="min-h-screen">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 text-xl font-bold text-primary-600">
              <GraduationCap className="w-7 h-7" />
              <span>LMS</span>
            </Link>
            <div className="flex items-center gap-4">
              <Link to="/courses" className="text-gray-600 dark:text-gray-300 hover:text-primary-600 font-medium">
                Browse Courses
              </Link>
              <Link to="/login" className="btn-secondary text-sm py-2 px-4">Login</Link>
              <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-20 px-4 bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6"
          >
            Learn Without
            <span className="text-primary-600"> Limits</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-8"
          >
            Your all-in-one learning management platform. Create courses, track progress, 
            and achieve your educational goals.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/register" className="btn-primary text-lg inline-flex items-center justify-center gap-2">
              Start Learning <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/courses" className="btn-outline text-lg inline-flex items-center justify-center gap-2">
              <PlayCircle className="w-5 h-5" /> Browse Courses
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Everything you need to succeed
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="card-hover text-center"
              >
                <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <feature.icon className="w-6 h-6 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-20 px-4 bg-primary-600 dark:bg-primary-800">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-white">
          {[
            { number: '10K+', label: 'Students' },
            { number: '500+', label: 'Courses' },
            { number: '100+', label: 'Teachers' },
            { number: '95%', label: 'Satisfaction' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-4xl font-bold mb-2">{stat.number}</div>
              <div className="text-primary-200">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-gray-900 text-gray-400">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center gap-2 text-xl font-bold text-white mb-4">
            <GraduationCap className="w-6 h-6 text-primary-400" />
            <span>LMS</span>
          </div>
          <p className="mb-4">Empowering education through technology.</p>
          <p>&copy; {new Date().getFullYear()} LMS Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
