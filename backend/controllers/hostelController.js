import Hostel from '../models/Hostel.js';
import ApiError from '../utils/apiError.js';

// @desc    Get all hostels (paginated, filtered, sorted)
// @route   GET /api/hostels
export const getHostels = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 12,
      sort = '-createdAt',
      type,
      city,
      minPrice,
      maxPrice,
      amenities,
      rating,
      status = 'active',
      search,
    } = req.query;

    const query = { status };

    if (type) query.type = type;
    if (city) query['address.city'] = new RegExp(city, 'i');
    if (rating) query.rating = { $gte: Number(rating) };
    if (amenities) {
      const amenityList = amenities.split(',');
      query.amenities = { $all: amenityList };
    }
    if (minPrice || maxPrice) {
      query['roomTypes.price'] = {};
      if (minPrice) query['roomTypes.price'].$gte = Number(minPrice);
      if (maxPrice) query['roomTypes.price'].$lte = Number(maxPrice);
    }
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') },
        { 'address.city': new RegExp(search, 'i') },
        { 'address.state': new RegExp(search, 'i') },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Hostel.countDocuments(query);

    const hostels = await Hostel.find(query)
      .populate('owner', 'name avatar')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: hostels.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      hostels,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured hostels
// @route   GET /api/hostels/featured
export const getFeaturedHostels = async (req, res, next) => {
  try {
    const hostels = await Hostel.find({ isFeatured: true, status: 'active' })
      .populate('owner', 'name avatar')
      .sort('-rating')
      .limit(8);

    res.json({ success: true, hostels });
  } catch (error) {
    next(error);
  }
};

// @desc    Get trending hostels (highest rated + most reviews)
// @route   GET /api/hostels/trending
export const getTrendingHostels = async (req, res, next) => {
  try {
    const hostels = await Hostel.find({ status: 'active' })
      .populate('owner', 'name avatar')
      .sort('-reviewCount -rating')
      .limit(8);

    res.json({ success: true, hostels });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single hostel
// @route   GET /api/hostels/:id
export const getHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.findById(req.params.id).populate('owner', 'name avatar email phone');

    if (!hostel) {
      throw new ApiError(404, 'Hostel not found');
    }

    res.json({ success: true, hostel });
  } catch (error) {
    next(error);
  }
};

// @desc    Create hostel
// @route   POST /api/hostels
export const createHostel = async (req, res, next) => {
  try {
    req.body.owner = req.user._id;
    const hostel = await Hostel.create(req.body);

    res.status(201).json({ success: true, hostel });
  } catch (error) {
    next(error);
  }
};

// @desc    Update hostel
// @route   PUT /api/hostels/:id
export const updateHostel = async (req, res, next) => {
  try {
    let hostel = await Hostel.findById(req.params.id);

    if (!hostel) {
      throw new ApiError(404, 'Hostel not found');
    }

    // Only admin or owner can update
    if (hostel.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to update this hostel');
    }

    hostel = await Hostel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ success: true, hostel });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete hostel
// @route   DELETE /api/hostels/:id
export const deleteHostel = async (req, res, next) => {
  try {
    const hostel = await Hostel.findById(req.params.id);

    if (!hostel) {
      throw new ApiError(404, 'Hostel not found');
    }

    if (hostel.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      throw new ApiError(403, 'Not authorized to delete this hostel');
    }

    await Hostel.findByIdAndDelete(req.params.id);

    res.json({ success: true, message: 'Hostel deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all hostels for admin (includes pending)
// @route   GET /api/hostels/admin/all
export const adminGetAllHostels = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = {};

    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { 'address.city': new RegExp(search, 'i') },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Hostel.countDocuments(query);

    const hostels = await Hostel.find(query)
      .populate('owner', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      count: hostels.length,
      total,
      totalPages: Math.ceil(total / Number(limit)),
      currentPage: Number(page),
      hostels,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Approve/Reject hostel
// @route   PUT /api/hostels/admin/:id/status
export const updateHostelStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const hostel = await Hostel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!hostel) {
      throw new ApiError(404, 'Hostel not found');
    }

    res.json({ success: true, hostel });
  } catch (error) {
    next(error);
  }
};
