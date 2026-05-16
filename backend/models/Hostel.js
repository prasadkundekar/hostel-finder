import mongoose from 'mongoose';
import slugify from 'slugify';

const roomTypeSchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['single', 'double', 'triple', 'dormitory'],
  },
  price: {
    type: Number,
    required: [true, 'Room price is required'],
    min: [0, 'Price cannot be negative'],
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
  },
  available: {
    type: Number,
    required: true,
    min: 0,
  },
});

const hostelSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hostel name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    slug: {
      type: String,
      unique: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    type: {
      type: String,
      required: [true, 'Hostel type is required'],
      enum: ['boys', 'girls', 'coed'],
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    address: {
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      pincode: { type: String, required: true },
      coordinates: {
        lat: { type: Number, required: true },
        lng: { type: Number, required: true },
      },
    },
    images: [
      {
        type: String,
      },
    ],
    amenities: [
      {
        type: String,
        enum: [
          'wifi',
          'ac',
          'food',
          'laundry',
          'parking',
          'gym',
          'library',
          'cctv',
          'power_backup',
          'water_purifier',
          'tv',
          'refrigerator',
          'hot_water',
          'attached_bathroom',
          'study_room',
          'medical',
        ],
      },
    ],
    roomTypes: [roomTypeSchema],
    rules: [{ type: String }],
    nearbyColleges: [
      {
        name: { type: String },
        distance: { type: String },
      },
    ],
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    totalBeds: {
      type: Number,
      default: 0,
    },
    occupiedBeds: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['active', 'pending', 'inactive'],
      default: 'pending',
    },
    contactPhone: { type: String },
    contactEmail: { type: String },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Indexes
hostelSchema.index({ 'address.city': 1 });
hostelSchema.index({ type: 1 });
hostelSchema.index({ rating: -1 });
hostelSchema.index({ status: 1 });
hostelSchema.index({ isFeatured: 1 });
hostelSchema.index({ name: 'text', description: 'text', 'address.city': 'text' });
hostelSchema.index({ 'address.coordinates': '2dsphere' });

// Virtual for availability percentage
hostelSchema.virtual('availabilityPercent').get(function () {
  if (this.totalBeds === 0) return 0;
  return Math.round(((this.totalBeds - this.occupiedBeds) / this.totalBeds) * 100);
});

// Virtual for minimum price
hostelSchema.virtual('minPrice').get(function () {
  if (!this.roomTypes || this.roomTypes.length === 0) return 0;
  return Math.min(...this.roomTypes.map((r) => r.price));
});

// Virtual for max price
hostelSchema.virtual('maxPrice').get(function () {
  if (!this.roomTypes || this.roomTypes.length === 0) return 0;
  return Math.max(...this.roomTypes.map((r) => r.price));
});

// Generate slug before saving
hostelSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true }) + '-' + Date.now();
  }
  next();
});

const Hostel = mongoose.model('Hostel', hostelSchema);
export default Hostel;
