import { motion } from 'framer-motion';

const variants = {
  text: <div className="skeleton h-4 w-full" />,
  title: <div className="skeleton h-8 w-3/4" />,
  avatar: <div className="skeleton rounded-full w-12 h-12" />,
  card: (
    <div className="space-y-3">
      <div className="skeleton h-40 w-full rounded-lg" />
      <div className="skeleton h-4 w-3/4" />
      <div className="skeleton h-4 w-1/2" />
    </div>
  ),
  table: (
    <div className="flex gap-4 p-3">
      <div className="skeleton h-4 w-1/4" />
      <div className="skeleton h-4 w-1/4" />
      <div className="skeleton h-4 w-1/4" />
      <div className="skeleton h-4 w-1/4" />
    </div>
  ),
  chart: (
    <div className="flex items-end gap-2 h-48">
      {[40, 65, 45, 80, 55, 90, 70, 50, 75, 60, 85, 55].map((h, i) => (
        <div key={i} className="skeleton flex-1" style={{ height: `${h}%` }} />
      ))}
    </div>
  ),
};

export default function Skeleton({ variant = 'text', count = 1, className = '' }) {
  const items = Array.from({ length: count });

  if (variant === 'custom') {
    return <div className={`skeleton ${className}`} />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`space-y-3 ${className}`}
      role="status"
      aria-label="Loading"
    >
      {items.map((_, i) => (
        <div key={i}>{variants[variant] || variants.text}</div>
      ))}
    </motion.div>
  );
}
