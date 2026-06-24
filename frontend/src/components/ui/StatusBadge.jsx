const statusColors = {
  active: 'badge-warning',
  draft: 'badge-warning',
  pending: 'badge-warning',
  completed: 'badge-success',
  published: 'badge-success',
  graded: 'badge-success',
  failed: 'badge-error',
  cancelled: 'badge-error',
  archived: 'badge-error',
  in_progress: 'badge-info',
};

const sizeClasses = {
  sm: 'text-xs px-2 py-0.5',
  md: 'text-sm px-2.5 py-1',
};

export default function StatusBadge({ status, size = 'sm' }) {
  const normalized = status?.toLowerCase().replace(/\s+/g, '_') || '';
  const colorClass = statusColors[normalized] || 'badge-info';

  return (
    <span className={`inline-flex items-center font-medium rounded-full ${colorClass} ${sizeClasses[size] || sizeClasses.sm}`}>
      {status}
    </span>
  );
}
