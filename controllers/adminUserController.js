import mongoose from "mongoose";

import User from "../models/User.js";
import UserSession from "../models/UserSession.js";

import { successResponse, errorResponse } from "../utils/response.js";

import { revokeAllUserSessions } from "../utils/userSession.js";

// ==========================================
// Get All Users
// ==========================================

export const getAllUsers = async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);

  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);

  const skip = (page - 1) * limit;

  const conditions = [];

  if (req.query.search?.trim()) {
    const search = req.query.search.trim();
    const regex = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i",
    );

    conditions.push({
      $or: [
        { name: regex },
        { email: regex },
        { mobile: regex },
        { membershipNumber: regex },
      ],
    });
  }

  if (req.query.hasMobile === "true") {
    conditions.push({ mobile: { $type: "string" } });
  } else if (req.query.hasMobile === "false") {
    conditions.push({
      $or: [{ mobile: { $exists: false } }, { mobile: null }, { mobile: "" }],
    });
  }

  const filter = conditions.length ? { $and: conditions } : {};

  const sortBy = [
    "name",
    "email",
    "createdAt",
    "lastLoginAt",
    "loginCount",
  ].includes(req.query.sortBy)
    ? req.query.sortBy
    : "createdAt";

  const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;

  const [users, totalUsers] = await Promise.all([
    User.find(filter)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit),

    User.countDocuments(filter),
  ]);

  return successResponse(res, {
    message: "Users fetched successfully.",
    data: {
      users,
      pagination: {
        totalUsers,
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        limit,
        hasNextPage: page < Math.ceil(totalUsers / limit),
        hasPrevPage: page > 1,
      },
    },
  });
};

// ==========================================
// Get User By ID
// ==========================================

export const getUserById = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, {
      statusCode: 400,
      message: "Invalid User ID.",
    });
  }

  const user = await User.findById(id);

  if (!user) {
    return errorResponse(res, {
      statusCode: 404,
      message: "User not found.",
    });
  }

  return successResponse(res, {
    message: "User fetched successfully.",
    data: {
      user,
    },
  });
};

// ==========================================
// Update User
// ==========================================

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid User ID.",
      });
    }

    const allowedFields = ["name", "email", "mobile", "membershipNumber"];

    const updates = {};

    for (const field of allowedFields) {
      if (Object.hasOwn(req.body, field)) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return errorResponse(res, {
        statusCode: 400,
        message: "No valid fields provided for update.",
      });
    }

    if (typeof updates.email === "string") {
      updates.email = updates.email.trim().toLowerCase();
    }

    if (typeof updates.name === "string") {
      updates.name = updates.name.trim();
    }

    if (typeof updates.mobile === "string") {
      updates.mobile = updates.mobile.trim() || undefined;
    }

    if (typeof updates.membershipNumber === "string") {
      updates.membershipNumber = updates.membershipNumber.trim() || undefined;
    }

    const user = await User.findByIdAndUpdate(
      id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!user) {
      return errorResponse(res, {
        statusCode: 404,
        message: "User not found.",
      });
    }

    return successResponse(res, {
      message: "User updated successfully.",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// Delete User
// ==========================================

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Invalid User ID.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return errorResponse(res, {
        statusCode: 404,
        message: "User not found.",
      });
    }

    await revokeAllUserSessions(user._id, "admin_action");

    await User.findByIdAndDelete(user._id);

    return successResponse(res, {
      message: "User deleted successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// Get User Session History (Admin)
// ==========================================

export const getUserSessionHistory = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, {
      statusCode: 400,
      message: "Invalid User ID.",
    });
  }

  const user = await User.findById(id);

  if (!user) {
    return errorResponse(res, {
      statusCode: 404,
      message: "User not found.",
    });
  }

  const sessions = await UserSession.find({
    user: user._id,
  }).sort({ createdAt: -1 });

  return successResponse(res, {
    message: "User session history fetched successfully.",
    data: {
      sessions,
    },
  });
};

// ==========================================
// Revoke User Active Session (Admin)
// ==========================================

export const revokeUserActiveSession = async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return errorResponse(res, {
      statusCode: 400,
      message: "Invalid User ID.",
    });
  }

  const user = await User.findById(id);

  if (!user) {
    return errorResponse(res, {
      statusCode: 404,
      message: "User not found.",
    });
  }

  await revokeAllUserSessions(user._id, "admin_action");

  return successResponse(res, {
    message: "User sessions revoked successfully.",
  });
};
