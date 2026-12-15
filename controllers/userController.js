
import UserSession from "../models/UserSession.js";

import { successResponse } from "../utils/response.js";

// ==========================================
// Get Logged In User Profile
// ==========================================

export const getUserProfile = async (req, res) => {
  return successResponse(res, {
    message: "User profile fetched successfully.",
    data: {
      user: req.user,
    },
  });
};

// ==========================================
// Get User Sessions
// ==========================================

export const getUserSessions = async (req, res) => {
  const sessions = await UserSession.find({
    user: req.user._id,
  })
    .select(
      "-refreshTokenHash"
    )
    .sort({ createdAt: -1 });

  return successResponse(res, {
    message: "User sessions fetched successfully.",
    data: {
      sessions,
    },
  });
};
