import { useState } from 'react';
import { motion } from 'framer-motion';
import { Input, Button } from '../common';
import { StarRating } from './StarRating';

export const ReviewForm = ({ onSubmit, loading = false, hostelId }) => {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!rating || !title || !comment) {
      alert('Please fill all fields');
      return;
    }
    onSubmit({ hostelId, rating, title, comment });
    setRating(0);
    setTitle('');
    setComment('');
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="p-6 rounded-2xl bg-white dark:bg-surface-800 border border-surface-200 dark:border-surface-700 space-y-5"
    >
      <div>
        <label className="block text-sm font-semibold text-surface-900 dark:text-white mb-3">
          Your Rating
        </label>
        <StarRating value={rating} onChange={setRating} size="lg" />
      </div>

      <Input
        label="Review Title"
        placeholder="e.g., Great location and clean rooms"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />

      <div>
        <label className="block text-sm font-semibold text-surface-900 dark:text-white mb-2">
          Your Review
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share your honest review... (min 50 characters)"
          className="w-full px-4 py-3 rounded-xl border-2 border-surface-200 dark:border-surface-700 bg-surface-50 dark:bg-surface-900 text-surface-900 dark:text-white placeholder:text-surface-400 focus:border-primary-500 focus:outline-none resize-none"
          rows="5"
          required
          minLength="50"
        />
        <p className="text-xs text-surface-500 mt-1">{comment.length} / 500 characters</p>
      </div>

      <Button type="submit" isLoading={loading} className="w-full">
        Submit Review
      </Button>
    </motion.form>
  );
};
