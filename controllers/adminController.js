
import {
  successResponse,
} from "../utils/response.js";

// ==========================================
// Get Logged In Admin Profile
// ==========================================

export const getAdminProfile = async (
  req,
  res,
) => {
  return successResponse(res, {
    message: "Admin profile fetched successfully.",
    data: {
      admin: req.admin,
    },
  });
};
