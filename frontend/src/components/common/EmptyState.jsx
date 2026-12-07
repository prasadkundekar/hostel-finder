import { Link } from 'react-router-dom';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionPath,
  action,
  className = '',
}) => {
  return (
    <div
      className={`
        flex flex-col items-center justify-center py-14 px-6 text-center
        rounded-2xl bg-white dark:bg-surface-900 border border-surface-200 dark:border-surface-800
        ${className}
      `}
    >
      {Icon && (
        <div className="w-14 h-14 rounded-2xl bg-surface-100 dark:bg-surface-800 flex items-center justify-center mb-5 text-surface-500 dark:text-surface-400">
          <Icon className="w-7 h-7" />
        </div>
      )}

      <h3 className="font-display text-lg font-bold text-surface-900 dark:text-white mb-1.5">{title}</h3>
      {description && <p className="text-sm text-surface-500 dark:text-surface-400 mb-6 max-w-md">{description}</p>}

      {actionLabel && (actionPath ? (
        <Link to={actionPath}>
          <Button variant="primary">{actionLabel}</Button>
        </Link>
      ) : action ? (
        <Button variant="primary" onClick={action}>{actionLabel}</Button>
      ) : null)}
    </div>
  );
};
