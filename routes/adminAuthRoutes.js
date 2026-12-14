
import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  registerAdmin,
  sendEmailOtp,
  verifyEmailOtp,
  sendMobileOtp,
  verifyMobileOtp,
  refreshAccessToken,
  logoutAdmin,
} from "../controllers/adminAuthController.js";

import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

// General Authentication Rate Limiter

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many authentication requests. Try again later.",
  },
});

// OTP Rate Limiter

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many OTP requests. Try again later.",
  },
});

// Public Admin Registration

router.post(
  "/register",
  authLimiter,
  asyncHandler(registerAdmin),
);

// Email OTP

router.post(
  "/email/send-otp",
  otpLimiter,
  asyncHandler(sendEmailOtp),
);

router.post(
  "/email/verify-otp",
  authLimiter,
  asyncHandler(verifyEmailOtp),
);

// Mobile OTP

router.post(
  "/mobile/send-otp",
  otpLimiter,
  asyncHandler(sendMobileOtp),
);

router.post(
  "/mobile/verify-otp",
  authLimiter,
  asyncHandler(verifyMobileOtp),
);

// Refresh Token

router.post(
  "/refresh",
  authLimiter,
  asyncHandler(refreshAccessToken),
);

// Logout

router.post(
  "/logout",
  asyncHandler(logoutAdmin),
);

export default router;
