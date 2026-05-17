import { motion } from 'framer-motion';
import { HiOutlineTrendingUp } from 'react-icons/hi';
import { Card } from '../common/Card';

export const StatsCard = ({
  label,
  value,
  change,
  icon: Icon,
  color = 'from-primary-500 to-primary-600',
}) => {
  const isPositive = change >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ translateY: -4 }}
    >
      <Card className="h-full">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-surface-500 dark:text-surface-400 mb-1">
              {label}
            </p>
            <p className="text-3xl font-bold text-surface-900 dark:text-white">
              {typeof value === 'number' ? value.toLocaleString() : value}
            </p>
            {change !== undefined && (
              <div className={`text-xs mt-2 ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
                <HiOutlineTrendingUp className="inline w-3 h-3 mr-1" />
                {isPositive ? '+' : ''}{change}% from last month
              </div>
            )}
          </div>
          {Icon && (
            <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`}>
              <Icon className="w-6 h-6 text-white" />
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
};
