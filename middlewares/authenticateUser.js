
import jwt from "jsonwebtoken";

import User from "../models/User.js";
import UserSession from "../models/UserSession.js";

import { errorResponse } from "../utils/response.js";

const authenticateUser = async (req, res, next) => {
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

    if (
      decoded.tokenType !== "access" ||
      decoded.role !== "user" ||
      !decoded.sessionId
    ) {
      return errorResponse(res, {
        statusCode: 401,
        message: "Invalid User access token.",
      });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      return errorResponse(res, {
        statusCode: 401,
        message: "User account not found.",
      });
    }

    const session = await UserSession.findOne({
      user: user._id,
      sessionId: decoded.sessionId,
      isActive: true,
      expiresAt: { $gt: new Date() },
    });

    if (!session) {
      return errorResponse(res, {
        statusCode: 401,
        message: "User session is invalid or expired.",
      });
    }

    await session.touch();

    req.user = user;
    req.userSession = session;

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

export default authenticateUser;
