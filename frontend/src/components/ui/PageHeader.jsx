import { motion } from 'framer-motion';

const buttonVariants = {
  primary: 'btn-primary inline-flex items-center gap-2',
  secondary: 'btn-secondary inline-flex items-center gap-2',
  outline: 'btn-outline inline-flex items-center gap-2',
};

export default function PageHeader({ title, subtitle, actions = [] }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6"
    >
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {subtitle}
          </p>
        )}
      </div>
      {actions.length > 0 && (
        <div className="flex items-center gap-2">
          {actions.map((action, i) => {
            const Icon = action.icon;
            const btnClass = buttonVariants[action.variant] || buttonVariants.primary;
            return (
              <button
                key={i}
                onClick={action.onClick}
                className={btnClass}
              >
                {Icon && <Icon className="w-4 h-4" />}
                {action.label}
              </button>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
