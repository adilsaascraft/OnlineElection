
import jwt from "jsonwebtoken";

import Admin from "../models/Admin.js";
import { errorResponse } from "../utils/response.js";

const authenticateAdmin = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return errorResponse(res, {
        statusCode: 401,
        message: "Authentication token is required.",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return errorResponse(res, {
        statusCode: 401,
        message: "Invalid authentication token.",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
    );

    if (decoded.tokenType !== "access") {
      return errorResponse(res, {
        statusCode: 401,
        message: "Invalid access token.",
      });
    }

    if (decoded.role !== "admin") {
      return errorResponse(res, {
        statusCode: 403,
        message: "Admin access required.",
      });
    }

    const admin = await Admin.findById(decoded.id);

    if (!admin) {
      return errorResponse(res, {
        statusCode: 401,
        message: "Admin account not found.",
      });
    }

    req.admin = admin;

    next();
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      return errorResponse(res, {
        statusCode: 401,
        message: "Invalid or expired access token.",
      });
    }

    next(error);
  }
};

export default authenticateAdmin;
