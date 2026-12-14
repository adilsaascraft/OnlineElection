
import jwt from "jsonwebtoken";

import Admin from "../models/Admin.js";

import generateOtp from "../utils/generateOtp.js";
import hashOtp from "../utils/hashOtp.js";
import verifyOtp from "../utils/verifyOtp.js";
import generateTokens from "../utils/generateTokens.js";

import sendEmail from "../utils/sendEmail.js";
import sendOtpSMS from "../utils/sendOtpSMS.js";

import {
  setRefreshTokenCookie,
  clearRefreshTokenCookie,
} from "../utils/cookies.js";

import {
  successResponse,
  errorResponse,
} from "../utils/response.js";

// ==========================================
// Constants
// ==========================================

const OTP_EXPIRES_MINUTES = Number(
  process.env.OTP_EXPIRES_MINUTES || 5,
);

const OTP_MAX_ATTEMPTS = Number(
  process.env.OTP_MAX_ATTEMPTS || 5,
);

const OTP_RESEND_COOLDOWN_SECONDS = Number(
  process.env.OTP_RESEND_COOLDOWN_SECONDS || 60,
);

const OTP_LOCK_DURATION_MINUTES = 15;


// ==========================================
// Helper: Check OTP Lock
// ==========================================

const isOtpLocked = (admin) => {
  return !!(
    admin.otpLockedUntil &&
    admin.otpLockedUntil > Date.now()
  );
};


// ==========================================
// Helper: Check OTP Cooldown
// ==========================================

const isOtpCooldownActive = (admin) => {
  if (!admin.otpLastSentAt) {
    return false;
  }

  const elapsed =
    Date.now() - admin.otpLastSentAt.getTime();

  return (
    elapsed <
    OTP_RESEND_COOLDOWN_SECONDS * 1000
  );
};


// ==========================================
// Helper: Generate and Send OTP
// ==========================================



const generateAndSendOtp = async ({ admin, channel }) => {
  if (isOtpLocked(admin)) {
    return {
      success: false,
      statusCode: 423,
      message: "Too many incorrect OTP attempts. Try again later.",
    };
  }

  if (isOtpCooldownActive(admin)) {
    const elapsed = Math.floor(
      (Date.now() - admin.otpLastSentAt.getTime()) / 1000
    );

    const remaining =
      OTP_RESEND_COOLDOWN_SECONDS - elapsed;

    return {
      success: false,
      statusCode: 429,
      message: `Please wait ${remaining} seconds before requesting another OTP.`,
    };
  }

  const otp = generateOtp();
  const otpHash = hashOtp(otp);

  // Save OTP Information
  admin.otpHash = otpHash;

  admin.otpExpiresAt = new Date(
    Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000
  );

  admin.otpAttempts = 0;
  admin.otpLastSentAt = new Date();
  admin.otpLockedUntil = null;
  admin.otpChannel = channel;

  await admin.save();

  try {
    // Send Email OTP
    if (channel === "email") {
      const templateKey = process.env.OTP_TEMPLATE_KEY;

      if (!templateKey) {
        throw new Error("OTP_TEMPLATE_KEY is not configured.");
      }

      await sendEmail({
        to: admin.email,
        name: admin.name,
        subject: "Online Election - Login OTP",
        templateKey,
        mergeInfo: {
          name: admin.name,
          otp,
          expiryMinutes: OTP_EXPIRES_MINUTES,
        },
      });
    }

    // Send Mobile OTP
    if (channel === "mobile") {
      await sendOtpSMS(admin.mobile, otp);
    }

    return {
      success: true,
      message: `OTP sent successfully to your registered ${channel}.`,
    };
  } catch (error) {
    // Clear OTP if delivery fails
    admin.otpHash = null;
    admin.otpExpiresAt = null;
    admin.otpAttempts = 0;
    admin.otpLastSentAt = null;
    admin.otpChannel = null;

    await admin.save();

    throw error;
  }
};



// ==========================================
// Helper: Verify Admin OTP
// ==========================================

const verifyAdminOtp = async ({
  admin,
  otp,
  channel,
}) => {
  if (isOtpLocked(admin)) {
    return {
      success: false,
      statusCode: 423,
      message: "Too many incorrect OTP attempts. Try again later.",
    };
  }

  if (
    !admin.otpHash ||
    !admin.otpExpiresAt ||
    admin.otpChannel !== channel
  ) {
    return {
      success: false,
      statusCode: 400,
      message: "Please request a new OTP.",
    };
  }

  // OTP Expiry

  if (admin.otpExpiresAt < new Date()) {
    admin.otpHash = null;
    admin.otpExpiresAt = null;
    admin.otpAttempts = 0;
    admin.otpChannel = null;

    await admin.save();

    return {
      success: false,
      statusCode: 400,
      message: "OTP has expired. Please request a new OTP.",
    };
  }

  // Verify OTP

  const submittedHash = hashOtp(otp);

  const isValid = verifyOtp(
    submittedHash,
    admin.otpHash,
  );

  if (!isValid) {
    admin.otpAttempts += 1;

    if (admin.otpAttempts >= OTP_MAX_ATTEMPTS) {
      admin.otpLockedUntil = new Date(
        Date.now() +
          OTP_LOCK_DURATION_MINUTES * 60 * 1000,
      );
    }

    await admin.save();

    return {
      success: false,
      statusCode: isOtpLocked(admin) ? 423 : 400,
      message: isOtpLocked(admin)
        ? "Too many incorrect OTP attempts. Try again later."
        : "Invalid OTP.",
    };
  }

  // OTP Verified

  admin.otpHash = null;
  admin.otpExpiresAt = null;
  admin.otpAttempts = 0;
  admin.otpLastSentAt = null;
  admin.otpLockedUntil = null;
  admin.otpChannel = null;

  admin.lastLoginAt = new Date();
  admin.loginCount += 1;

  await admin.save();

  return {
    success: true,
    admin,
  };
};


// ==========================================
// Public Admin Registration
// ==========================================

export const registerAdmin = async (
  req,
  res,
  next,
) => {
  try {
    const { name, email, mobile } = req.body;

    if (
      !name?.trim() ||
      !email?.trim() ||
      !mobile?.trim()
    ) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Name, email and mobile are required.",
      });
    }

    const normalizedName = name.trim();

    const normalizedEmail = email.trim().toLowerCase();

    const normalizedMobile = mobile.trim();

    // Check Existing Admin

    const existingAdmin = await Admin.findOne({
      $or: [
        { email: normalizedEmail },
        { mobile: normalizedMobile },
      ],
    });

    if (existingAdmin) {
      return errorResponse(res, {
        statusCode: 409,
        message:
          "An Admin with this email or mobile already exists.",
      });
    }

    // Create Admin

    const admin = await Admin.create({
      name: normalizedName,
      email: normalizedEmail,
      mobile: normalizedMobile,
    });

    return successResponse(res, {
      statusCode: 201,
      message: "Admin registered successfully.",
      data: {
        admin,
      },
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// Send Email OTP
// ==========================================

export const sendEmailOtp = async (
  req,
  res,
  next,
) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!email) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Email is required.",
      });
    }

    const admin = await Admin.findOne({ email });

    if (!admin) {
      return errorResponse(res, {
        statusCode: 404,
        message: "Admin not found.",
      });
    }

    const result = await generateAndSendOtp({
      admin,
      channel: "email",
    });

    if (!result.success) {
      return errorResponse(res, {
        statusCode: result.statusCode,
        message: result.message,
      });
    }

    return successResponse(res, {
      message: result.message,
      data: {
        channel: "email",
        expiresInMinutes: OTP_EXPIRES_MINUTES,
        resendCooldownSeconds:
          OTP_RESEND_COOLDOWN_SECONDS,
      },
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// Verify Email OTP
// ==========================================

export const verifyEmailOtp = async (
  req,
  res,
  next,
) => {
  try {
    const email =
      typeof req.body.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    const otp =
      typeof req.body.otp === "string"
        ? req.body.otp.trim()
        : "";

    if (!email || !otp) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Email and OTP are required.",
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return errorResponse(res, {
        statusCode: 400,
        message: "OTP must be a valid 6-digit number.",
      });
    }

    const admin = await Admin.findOne({ email }).select(
      "+otpHash",
    );

    if (!admin) {
      return errorResponse(res, {
        statusCode: 404,
        message: "Admin not found.",
      });
    }

    const result = await verifyAdminOtp({
      admin,
      otp,
      channel: "email",
    });

    if (!result.success) {
      return errorResponse(res, {
        statusCode: result.statusCode,
        message: result.message,
      });
    }

    const tokens = await generateTokens({
      admin: result.admin,
    });

    setRefreshTokenCookie(
      res,
      tokens.refreshToken,
    );

    return successResponse(res, {
      message: "Email OTP verified. Login successful.",
      data: {
        admin: result.admin,
        accessToken: tokens.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// Send Mobile OTP
// ==========================================

export const sendMobileOtp = async (
  req,
  res,
  next,
) => {
  try {
    const mobile =
      typeof req.body.mobile === "string"
        ? req.body.mobile.trim()
        : "";

    if (!mobile) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Mobile number is required.",
      });
    }

    const admin = await Admin.findOne({ mobile });

    if (!admin) {
      return errorResponse(res, {
        statusCode: 404,
        message: "Admin not found.",
      });
    }

    const result = await generateAndSendOtp({
      admin,
      channel: "mobile",
    });

    if (!result.success) {
      return errorResponse(res, {
        statusCode: result.statusCode,
        message: result.message,
      });
    }

    return successResponse(res, {
      message: result.message,
      data: {
        channel: "mobile",
        expiresInMinutes: OTP_EXPIRES_MINUTES,
        resendCooldownSeconds:
          OTP_RESEND_COOLDOWN_SECONDS,
      },
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// Verify Mobile OTP
// ==========================================

export const verifyMobileOtp = async (
  req,
  res,
  next,
) => {
  try {
    const mobile =
      typeof req.body.mobile === "string"
        ? req.body.mobile.trim()
        : "";

    const otp =
      typeof req.body.otp === "string"
        ? req.body.otp.trim()
        : "";

    if (!mobile || !otp) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Mobile number and OTP are required.",
      });
    }

    if (!/^\d{6}$/.test(otp)) {
      return errorResponse(res, {
        statusCode: 400,
        message: "OTP must be a valid 6-digit number.",
      });
    }

    const admin = await Admin.findOne({ mobile }).select(
      "+otpHash",
    );

    if (!admin) {
      return errorResponse(res, {
        statusCode: 404,
        message: "Admin not found.",
      });
    }

    const result = await verifyAdminOtp({
      admin,
      otp,
      channel: "mobile",
    });

    if (!result.success) {
      return errorResponse(res, {
        statusCode: result.statusCode,
        message: result.message,
      });
    }

    const tokens = await generateTokens({
      admin: result.admin,
    });

    setRefreshTokenCookie(
      res,
      tokens.refreshToken,
    );

    return successResponse(res, {
      message: "Mobile OTP verified. Login successful.",
      data: {
        admin: result.admin,
        accessToken: tokens.accessToken,
      },
    });
  } catch (error) {
    next(error);
  }
};


// ==========================================
// Refresh Access Token
// ==========================================

export const refreshAccessToken = async (
  req,
  res,
  next,
) => {
  try {
    const refreshToken = req.cookies?.refreshToken;

    if (!refreshToken) {
      return errorResponse(res, {
        statusCode: 401,
        message: "Refresh token is required.",
      });
    }

    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET,
    );

    if (
      decoded.tokenType !== "refresh" ||
      decoded.role !== "admin"
    ) {
      return errorResponse(res, {
        statusCode: 401,
        message: "Invalid refresh token.",
      });
    }

    const admin = await Admin.findById(decoded.id);

    if (!admin) {
      clearRefreshTokenCookie(res);

      return errorResponse(res, {
        statusCode: 401,
        message: "Admin account not found.",
      });
    }

    const tokens = await generateTokens({ admin });

    setRefreshTokenCookie(
      res,
      tokens.refreshToken,
    );

    return successResponse(res, {
      message: "Access token refreshed successfully.",
      data: {
        accessToken: tokens.accessToken,
      },
    });
  } catch (error) {
    if (
      error.name === "TokenExpiredError" ||
      error.name === "JsonWebTokenError"
    ) {
      clearRefreshTokenCookie(res);

      return errorResponse(res, {
        statusCode: 401,
        message: "Invalid or expired refresh token.",
      });
    }

    next(error);
  }
};


// ==========================================
// Admin Logout
// ==========================================

export const logoutAdmin = async (
  req,
  res,
) => {
  clearRefreshTokenCookie(res);

  return successResponse(res, {
    message: "Logged out successfully.",
  });
};
