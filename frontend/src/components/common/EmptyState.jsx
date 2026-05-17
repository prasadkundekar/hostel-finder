import { Link } from 'react-router-dom';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionPath,
  action,
  image,
  className = '',
}) => {
  return (
    <div
      className={`
        flex flex-col items-center justify-center py-16 px-6 text-center
        ${className}
      `}
    >
      {image ? (
        <img src={image} alt="empty" className="w-32 h-32 opacity-50 mb-6" />
      ) : Icon ? (
        <div className="w-16 h-16 rounded-full bg-surface-100 dark:bg-surface-700 flex items-center justify-center mb-6">
          <Icon className="w-8 h-8 text-surface-400" />
        </div>
      ) : null}

      <h3 className="text-xl font-bold text-surface-900 dark:text-white mb-2">{title}</h3>
      {description && <p className="text-surface-500 mb-6 max-w-md">{description}</p>}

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
