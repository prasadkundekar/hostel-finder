import { motion } from 'framer-motion';
import { HiOutlineTrash } from 'react-icons/hi';
import { Card } from '../common/Card';
import { StarRating } from './StarRating';
import { Button } from '../common/Button';

export const ReviewCard = ({
  review,
  onDelete,
  canDelete = false,
  deleting = false,
}) => {
  const reviewDate = new Date(review.createdAt).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card>
        <div className="space-y-3">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center text-white font-semibold">
                  {review.user?.name?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-surface-900 dark:text-white">
                    {review.user?.name || 'Anonymous'}
                  </p>
                  <p className="text-xs text-surface-500">{reviewDate}</p>
                </div>
              </div>
              <StarRating value={review.rating} readOnly size="sm" />
            </div>
            {canDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(review._id)}
                isLoading={deleting}
                className="!p-2"
              >
                <HiOutlineTrash className="w-4 h-4" />
              </Button>
            )}
          </div>

          {/* Title & Comment */}
          <div>
            <h4 className="font-semibold text-surface-900 dark:text-white mb-1">
              {review.title}
            </h4>
            <p className="text-sm text-surface-600 dark:text-surface-400 leading-relaxed">
              {review.comment}
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

export const ReviewsList = ({ reviews, onDelete, currentUserId, isDeleting }) => {
  return (
    <div className="space-y-4">
      {reviews.map(review => (
        <ReviewCard
          key={review._id}
          review={review}
          onDelete={onDelete}
          canDelete={currentUserId === review.user?._id}
          deleting={isDeleting === review._id}
        />
      ))}
    </div>
  );
};
