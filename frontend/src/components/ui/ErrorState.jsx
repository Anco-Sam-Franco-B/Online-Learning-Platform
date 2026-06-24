import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';

export default function ErrorState({ message, onRetry, statusCode }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center justify-center py-16 px-4"
    >
      <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center mb-4">
        <AlertTriangle className="w-8 h-8 text-red-500 dark:text-red-400" />
      </div>
      {statusCode && (
        <span className="text-sm font-mono font-bold text-red-400 dark:text-red-500 mb-1">
          {statusCode}
        </span>
      )}
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">
        Something went wrong
      </h3>
      {message && (
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center max-w-sm mb-6">
          {message}
        </p>
      )}
      {onRetry && (
        <button
          onClick={onRetry}
          className="btn-primary inline-flex items-center gap-2"
        >
          Try Again
        </button>
      )}
    </motion.div>
  );
}
