import Hostel from '../models/Hostel.js';
import ApiError from '../utils/apiError.js';
import { escapeRegex } from '../utils/regex.js';

const PERMITTED_HOSTEL_FIELDS = [
  'name',
  'description',
  'type',
  'address',
  'images',
  'amenities',
  'roomTypes',
  'rules',
  'nearbyColleges',
  'totalBeds',
  'contactPhone',
  'contactEmail',
];

const pickHostelPayload = (body) => {
  const payload = {};
  for (const field of PERMITTED_HOSTEL_FIELDS) {
    if (body[field] !== undefined) {
      payload[field] = body[field];
    }
  }
  return payload;
};

export const listHostels = async (queryParams) => {
  const page = Number(queryParams.page) || 1;
  const limit = Math.min(Number(queryParams.limit) || 12, 50);
  const sort = queryParams.sort || '-createdAt';
  const { type, city, minPrice, maxPrice, amenities, rating, search } = queryParams;

  // Public discovery only returns active listings
  const query = { status: 'active' };

  if (type) query.type = type;
  if (city) query['address.city'] = new RegExp(escapeRegex(city), 'i');
  if (rating !== undefined && rating !== '') query.rating = { $gte: Number(rating) };

  if (amenities) {
    const amenityList = String(amenities)
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 20);
    if (amenityList.length > 0) {
      query.amenities = { $all: amenityList };
    }
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceMatch = {};
    if (minPrice !== undefined && minPrice !== '') priceMatch.$gte = Number(minPrice);
    if (maxPrice !== undefined && maxPrice !== '') priceMatch.$lte = Number(maxPrice);
    if (Object.keys(priceMatch).length > 0) {
      query.roomTypes = { $elemMatch: { price: priceMatch } };
    }
  }

  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), 'i');
    query.$or = [
      { name: safeRegex },
      { description: safeRegex },
      { 'address.city': safeRegex },
      { 'address.state': safeRegex },
    ];
  }

  const skip = (page - 1) * limit;
  const [total, hostels] = await Promise.all([
    Hostel.countDocuments(query),
    Hostel.find(query)
      .populate('owner', 'name avatar')
      .sort(sort)
      .skip(skip)
      .limit(limit),
  ]);

  return {
    count: hostels.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    hostels,
  };
};

export const getFeaturedHostels = async () => {
  return Hostel.find({ isFeatured: true, status: 'active' })
    .populate('owner', 'name avatar')
    .sort('-rating')
    .limit(8);
};

export const getTrendingHostels = async () => {
  return Hostel.find({ status: 'active' })
    .populate('owner', 'name avatar')
    .sort('-reviewCount -rating')
    .limit(8);
};

export const getHostelById = async (id) => {
  const hostel = await Hostel.findById(id).populate('owner', 'name avatar email phone');
  if (!hostel) {
    throw new ApiError(404, 'Hostel not found');
  }
  return hostel;
};

export const createHostel = async (user, body) => {
  const sanitized = pickHostelPayload(body);

  const hostel = await Hostel.create({
    ...sanitized,
    owner: user._id,
    status: user.role === 'admin' ? 'active' : 'pending',
    isVerified: false,
    isFeatured: false,
    rating: 0,
    reviewCount: 0,
    occupiedBeds: 0,
  });

  return hostel;
};

export const updateHostel = async (user, id, body) => {
  const hostel = await Hostel.findById(id);
  if (!hostel) {
    throw new ApiError(404, 'Hostel not found');
  }

  const isOwner = hostel.owner.toString() === user._id.toString();
  const isAdmin = user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Not authorized to update this hostel');
  }

  const sanitized = pickHostelPayload(body);
  hostel.set(sanitized);
  await hostel.save();

  return hostel;
};

export const deleteHostel = async (user, id) => {
  const hostel = await Hostel.findById(id);
  if (!hostel) {
    throw new ApiError(404, 'Hostel not found');
  }

  const isOwner = hostel.owner.toString() === user._id.toString();
  const isAdmin = user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Not authorized to delete this hostel');
  }

  await Hostel.findByIdAndDelete(id);
};

export const adminListHostels = async (queryParams) => {
  const page = Number(queryParams.page) || 1;
  const limit = Math.min(Number(queryParams.limit) || 20, 100);
  const { status, search } = queryParams;

  const query = {};
  if (status) query.status = status;
  if (search) {
    const safeRegex = new RegExp(escapeRegex(search), 'i');
    query.$or = [{ name: safeRegex }, { 'address.city': safeRegex }];
  }

  const skip = (page - 1) * limit;
  const [total, hostels] = await Promise.all([
    Hostel.countDocuments(query),
    Hostel.find(query)
      .populate('owner', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
  ]);

  return {
    count: hostels.length,
    total,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    hostels,
  };
};

export const adminUpdateHostelStatus = async (id, { status, isVerified, isFeatured }) => {
  const update = { status };
  if (typeof isVerified === 'boolean') update.isVerified = isVerified;
  if (typeof isFeatured === 'boolean') update.isFeatured = isFeatured;

  const hostel = await Hostel.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  });

  if (!hostel) {
    throw new ApiError(404, 'Hostel not found');
  }

  return hostel;
};

