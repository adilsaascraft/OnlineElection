
import express from "express";
import { rateLimit } from "express-rate-limit";

import {
  registerUser,
  sendEmailOtp,
  verifyEmailOtp,
  sendMobileOtp,
  verifyMobileOtp,
  refreshAccessToken,
  logoutUser,
} from "../controllers/userAuthController.js";

import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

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

router.post(
  "/register",
  authLimiter,
  asyncHandler(registerUser),
);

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

router.post(
  "/refresh",
  authLimiter,
  asyncHandler(refreshAccessToken),
);

router.post(
  "/logout",
  asyncHandler(logoutUser),
);

export default router;
