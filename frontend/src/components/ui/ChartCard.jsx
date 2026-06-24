import { motion } from 'framer-motion';
import Skeleton from './Skeleton';

export default function ChartCard({ title, subtitle, children, loading = false, height = 300 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="card"
    >
      {(title || subtitle) && (
        <div className="flex items-start justify-between mb-4">
          <div>
            {title && (
              <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>
      )}
      <div style={{ minHeight: height }}>
        {loading ? (
          <div className="flex items-center justify-center" style={{ height }}>
            <Skeleton variant="chart" />
          </div>
        ) : (
          children
        )}
      </div>
    </motion.div>
  );
}
