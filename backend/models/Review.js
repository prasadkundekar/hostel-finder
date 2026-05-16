import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    hostel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hostel',
      required: true,
    },
    rating: {
      type: Number,
      required: [true, 'Rating is required'],
      min: 1,
      max: 5,
    },
    title: {
      type: String,
      trim: true,
      maxlength: 100,
    },
    comment: {
      type: String,
      required: [true, 'Review comment is required'],
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
  }
);

// One review per user per hostel
reviewSchema.index({ user: 1, hostel: 1 }, { unique: true });
reviewSchema.index({ hostel: 1, createdAt: -1 });

// Static method to calculate average rating
reviewSchema.statics.calcAverageRating = async function (hostelId) {
  const stats = await this.aggregate([
    { $match: { hostel: hostelId } },
    {
      $group: {
        _id: '$hostel',
        avgRating: { $avg: '$rating' },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length > 0) {
    await mongoose.model('Hostel').findByIdAndUpdate(hostelId, {
      rating: Math.round(stats[0].avgRating * 10) / 10,
      reviewCount: stats[0].numReviews,
    });
  } else {
    await mongoose.model('Hostel').findByIdAndUpdate(hostelId, {
      rating: 0,
      reviewCount: 0,
    });
  }
};

// Recalculate after save/remove
reviewSchema.post('save', function () {
  this.constructor.calcAverageRating(this.hostel);
});

reviewSchema.post('findOneAndDelete', function (doc) {
  if (doc) {
    doc.constructor.calcAverageRating(doc.hostel);
  }
});

const Review = mongoose.model('Review', reviewSchema);
export default Review;
