import { motion } from 'framer-motion';

const getActivityIcon = (type) => {
  const icons = {
    booking: '📅',
    review: '⭐',
    favorite: '❤️',
    payment: '💳',
    message: '💬',
  };
  return icons[type] || '📝';
};

export const ActivityFeed = ({ activities = [] }) => {
  return (
    <div className="space-y-3">
      {activities.map((activity, idx) => (
        <motion.div
          key={activity._id || idx}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="flex items-start gap-3 p-4 rounded-xl hover:bg-surface-50 dark:hover:bg-surface-700/50 transition-colors"
        >
          <div className="text-2xl">{getActivityIcon(activity.type)}</div>
          <div className="flex-1">
            <p className="text-sm font-medium text-surface-900 dark:text-white">
              {activity.title}
            </p>
            <p className="text-xs text-surface-500 mt-1">{activity.timestamp}</p>
          </div>
          {activity.status && (
            <span className={`text-xs font-semibold px-2 py-1 rounded-full ${
              activity.status === 'confirmed'
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                : activity.status === 'pending'
                ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'
                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
            }`}>
              {activity.status}
            </span>
          )}
        </motion.div>
      ))}
    </div>
  );
};
