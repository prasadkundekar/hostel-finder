import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineStar, HiStar } from 'react-icons/hi';

export const StarRating = ({ value = 0, onChange, readOnly = false, size = 'md' }) => {
  const [hoverValue, setHoverValue] = useState(0);

  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <motion.button
          key={star}
          whileHover={readOnly ? {} : { scale: 1.2 }}
          onMouseEnter={() => !readOnly && setHoverValue(star)}
          onMouseLeave={() => !readOnly && setHoverValue(0)}
          onClick={() => !readOnly && onChange(star)}
          disabled={readOnly}
          type="button"
          className={`transition-colors ${readOnly ? 'cursor-default' : 'cursor-pointer'}`}
        >
          {star <= (hoverValue || value) ? (
            <HiStar className={`${sizes[size]} text-amber-400 fill-current`} />
          ) : (
            <HiOutlineStar className={`${sizes[size]} text-surface-300 dark:text-surface-600`} />
          )}
        </motion.button>
      ))}
    </div>
  );
};

export const RatingBadge = ({ rating, count }) => {
  return (
    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary-50 dark:bg-primary-900/20">
      <HiStar className="w-4 h-4 text-amber-400 fill-current" />
      <span className="font-semibold text-surface-900 dark:text-white">{rating.toFixed(1)}</span>
      <span className="text-sm text-surface-600 dark:text-surface-400">({count} reviews)</span>
    </div>
  );
};
