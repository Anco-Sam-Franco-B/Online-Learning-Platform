import { Outlet, Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <Link to="/" className="inline-flex items-center gap-2 text-2xl font-bold text-primary-600">
              <BookOpen className="w-8 h-8" />
              <span>LMS</span>
            </Link>
            <p className="mt-2 text-gray-500 dark:text-gray-400">Learning Management System</p>
          </div>
          <div className="glass rounded-2xl p-8 shadow-xl">
            <Outlet />
          </div>
        </div>
      </div>
    </div>
  );
}
