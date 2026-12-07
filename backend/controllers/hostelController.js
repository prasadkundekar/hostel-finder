import * as hostelService from '../services/hostelService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getHostels = async (req, res, next) => {
  try {
    const result = await hostelService.listHostels(req.query);
    return sendSuccess(res, { data: result });
  } catch (error) {
    return next(error);
  }
};

export const getFeaturedHostels = async (req, res, next) => {
  try {
    const hostels = await hostelService.getFeaturedHostels();
    return sendSuccess(res, { data: { hostels } });
  } catch (error) {
    return next(error);
  }
};

export const getTrendingHostels = async (req, res, next) => {
  try {
    const hostels = await hostelService.getTrendingHostels();
    return sendSuccess(res, { data: { hostels } });
  } catch (error) {
    return next(error);
  }
};

export const getHostel = async (req, res, next) => {
  try {
    const hostel = await hostelService.getHostelById(req.params.id);
    return sendSuccess(res, { data: { hostel } });
  } catch (error) {
    return next(error);
  }
};

export const createHostel = async (req, res, next) => {
  try {
    const hostel = await hostelService.createHostel(req.user, req.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Hostel created successfully',
      data: { hostel },
    });
  } catch (error) {
    return next(error);
  }
};

export const updateHostel = async (req, res, next) => {
  try {
    const hostel = await hostelService.updateHostel(req.user, req.params.id, req.body);
    return sendSuccess(res, { data: { hostel } });
  } catch (error) {
    return next(error);
  }
};

export const deleteHostel = async (req, res, next) => {
  try {
    await hostelService.deleteHostel(req.user, req.params.id);
    return sendSuccess(res, { message: 'Hostel deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

export const adminGetAllHostels = async (req, res, next) => {
  try {
    const result = await hostelService.adminListHostels(req.query);
    return sendSuccess(res, { data: result });
  } catch (error) {
    return next(error);
  }
};

export const updateHostelStatus = async (req, res, next) => {
  try {
    const hostel = await hostelService.adminUpdateHostelStatus(req.params.id, req.body);
    return sendSuccess(res, { data: { hostel } });
  } catch (error) {
    return next(error);
  }
};
