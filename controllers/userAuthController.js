
import jwt from "jsonwebtoken";
import crypto from "crypto";

import User from "../models/User.js";
import UserSession from "../models/UserSession.js";

import generateOtp from "../utils/generateOtp.js";
import hashOtp from "../utils/hashOtp.js";
import verifyOtp from "../utils/verifyOtp.js";
import hashRefreshToken from "../utils/hashRefreshToken.js";
import generateUserTokens from "../utils/generateUserTokens.js";

import sendEmail from "../utils/sendEmail.js";
import sendOtpSMS from "../utils/sendOtpSMS.js";

import {
  setUserRefreshTokenCookie,
  clearUserRefreshTokenCookie,
} from "../utils/cookies.js";

import {
  getUserSessionExpiry,
  revokeUserSession,
  revokeAllUserSessions,
} from "../utils/userSession.js";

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
// Helpers
// ==========================================

const isOtpLocked = (user) => {
  return Boolean(
    user.otpLockedUntil &&
    user.otpLockedUntil.getTime() > Date.now()
  );
};

const isOtpCooldownActive = (user) => {
  if (!user.otpLastSentAt) return false;

  return (
    Date.now() - user.otpLastSentAt.getTime() <
    OTP_RESEND_COOLDOWN_SECONDS * 1000
  );
};

// If membership number exists on the record,
// the login request must contain the correct value.
const validateMembershipNumber = (user, membershipNumber) => {
  if (!user.membershipNumber) {
    return true;
  }

  if (
    typeof membershipNumber !== "string" ||
    !membershipNumber.trim()
  ) {
    return false;
  }

  return (
    user.membershipNumber.trim() ===
    membershipNumber.trim()
  );
};

const clearOtpFields = (user) => {
  user.otpHash = null;
  user.otpExpiresAt = null;
  user.otpAttempts = 0;
  user.otpLastSentAt = null;
  user.otpLockedUntil = null;
  user.otpChannel = null;
};

// ==========================================
// Generate and Send OTP
// ==========================================

const generateAndSendOtp = async ({ user, channel }) => {
  if (isOtpLocked(user)) {
    return {
      success: false,
      statusCode: 423,
      message: "Too many incorrect OTP attempts. Try again later.",
    };
  }

  if (isOtpCooldownActive(user)) {
    const elapsed = Math.floor(
      (Date.now() - user.otpLastSentAt.getTime()) / 1000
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

  user.otpHash = hashOtp(otp);
  user.otpExpiresAt = new Date(
    Date.now() + OTP_EXPIRES_MINUTES * 60 * 1000
  );
  user.otpAttempts = 0;
  user.otpLastSentAt = new Date();
  user.otpLockedUntil = null;
  user.otpChannel = channel;

  await user.save();

  try {
    if (channel === "email") {
      const templateKey = process.env.OTP_TEMPLATE_KEY;

      if (!templateKey) {
        throw new Error("OTP_TEMPLATE_KEY is not configured.");
      }

      await sendEmail({
        to: user.email,
        name: user.name,
        subject: "Online Election - Login OTP",
        templateKey,
        mergeInfo: {
          name: user.name,
          otp,
          expiryMinutes: OTP_EXPIRES_MINUTES,
        },
      });
    }

    if (channel === "mobile") {
      await sendOtpSMS(user.mobile, otp);
    }

    return {
      success: true,
      message: `OTP sent successfully to your registered ${channel}.`,
    };
  } catch (error) {
    clearOtpFields(user);
    await user.save();
    throw error;
  }
};

// ==========================================
// Verify User OTP
// ==========================================

const verifyUserOtp = async ({ user, otp, channel }) => {
  if (isOtpLocked(user)) {
    return {
      success: false,
      statusCode: 423,
      message: "Too many incorrect OTP attempts. Try again later.",
    };
  }

  if (
    !user.otpHash ||
    !user.otpExpiresAt ||
    user.otpChannel !== channel
  ) {
    return {
      success: false,
      statusCode: 400,
      message: "Please request a new OTP.",
    };
  }

  if (user.otpExpiresAt.getTime() < Date.now()) {
    clearOtpFields(user);
    await user.save();

    return {
      success: false,
      statusCode: 400,
      message: "OTP has expired. Please request a new OTP.",
    };
  }

  const submittedHash = hashOtp(otp);

  const isValid = verifyOtp(
    submittedHash,
    user.otpHash,
  );

  if (!isValid) {
    user.otpAttempts += 1;

    if (user.otpAttempts >= OTP_MAX_ATTEMPTS) {
      user.otpLockedUntil = new Date(
        Date.now() +
        OTP_LOCK_DURATION_MINUTES * 60 * 1000
      );
    }

    await user.save();

    const locked = isOtpLocked(user);

    return {
      success: false,
      statusCode: locked ? 423 : 400,
      message: locked
        ? "Too many incorrect OTP attempts. Try again later."
        : "Invalid OTP.",
    };
  }

  clearOtpFields(user);

  user.lastLoginAt = new Date();
  user.loginCount += 1;

  await user.save();

  return {
    success: true,
    user,
  };
};

// ==========================================
// Create User Session
// ==========================================

const createUserSession = async ({ user, req, res }) => {
  // Revoke previous active session.
  const existingSession = await UserSession.findOne({
    user: user._id,
    isActive: true,
  });

  if (existingSession) {
    await revokeUserSession(existingSession, "new_login");
  }

  const sessionId = crypto.randomUUID();

  const tokens = generateUserTokens({
    user,
    sessionId,
  });

  const refreshTokenHash = hashRefreshToken(
    tokens.refreshToken,
  );

  const expiresAt = getUserSessionExpiry();

  const session = await UserSession.create({
    user: user._id,
    sessionId,
    refreshTokenHash,
    expiresAt,

    lastActivityAt: new Date(),

    ipAddress: req.ip || null,
    userAgent: req.headers["user-agent"] || null,

    deviceId: req.body.deviceId || null,
    deviceName: req.body.deviceName || null,
    browser: req.body.browser || null,
    operatingSystem: req.body.operatingSystem || null,
    platform: req.body.platform || null,
    appVersion: req.body.appVersion || null,
  });

  setUserRefreshTokenCookie(
    req.res,
    tokens.refreshToken,
  );

  return {
    session,
    accessToken: tokens.accessToken,
  };
};

// ==========================================
// User Registration
// ==========================================

export const registerUser = async (req, res, next) => {
  try {
    const {
      name,
      email,
      mobile,
      membershipNumber,
    } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof email !== "string" ||
      !email.trim()
    ) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Name and email are required.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const normalizedMobile =
      typeof mobile === "string"
        ? mobile.trim()
        : "";

    const normalizedMembership =
      typeof membershipNumber === "string"
        ? membershipNumber.trim()
        : "";

    if (normalizedMobile && !/^\+?[1-9]\d{7,14}$/.test(normalizedMobile)) {
      return errorResponse(res, {
        statusCode: 400,
        message: "Please enter a valid mobile number.",
      });
    }

    const existingUser = await User.findOne({
      $or: [
        { email: normalizedEmail },
        ...(normalizedMobile
          ? [{ mobile: normalizedMobile }]
          : []),
      ],
    });

    if (existingUser) {
      return errorResponse(res, {
        statusCode: 409,
        message: "A User with this email or mobile already exists.",
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      ...(normalizedMobile && {
        mobile: normalizedMobile,
      }),
      ...(normalizedMembership && {
        membershipNumber: normalizedMembership,
      }),
    });

    return successResponse(res, {
      statusCode: 201,
      message: "User registered successfully.",
      data: {
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// Send Email OTP
// ==========================================

export const sendEmailOtp = async (req, res, next) => {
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

    const user = await User.findOne({ email });

    if (!user) {
      return errorResponse(res, {
        statusCode: 404,
        message: "User not found.",
      });
    }

    if (!validateMembershipNumber(user, req.body.membershipNumber)) {
      return errorResponse(res, {
        statusCode: 403,
        message: "Invalid or missing membership number.",
      });
    }

    const result = await generateAndSendOtp({
      user,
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
        resendCooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// Verify Email OTP
// ==========================================

export const verifyEmailOtp = async (req, res, next) => {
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

    const user = await User.findOne({ email }).select("+otpHash");

    if (!user) {
      return errorResponse(res, {
        statusCode: 404,
        message: "User not found.",
      });
    }

    if (!validateMembershipNumber(user, req.body.membershipNumber)) {
      return errorResponse(res, {
        statusCode: 403,
        message: "Invalid or missing membership number.",
      });
    }

    const result = await verifyUserOtp({
      user,
      otp,
      channel: "email",
    });

    if (!result.success) {
      return errorResponse(res, {
        statusCode: result.statusCode,
        message: result.message,
      });
    }

    const sessionData = await createUserSession({
      user: result.user,
      req,
      res,
    });

    return successResponse(res, {
      message: "Email OTP verified. Login successful.",
      data: {
        user: result.user,
        accessToken: sessionData.accessToken,
        sessionId: sessionData.session.sessionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// Send Mobile OTP
// ==========================================

export const sendMobileOtp = async (req, res, next) => {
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

    const user = await User.findOne({ mobile });

    if (!user) {
      return errorResponse(res, {
        statusCode: 404,
        message: "User not found.",
      });
    }

    if (!validateMembershipNumber(user, req.body.membershipNumber)) {
      return errorResponse(res, {
        statusCode: 403,
        message: "Invalid or missing membership number.",
      });
    }

    const result = await generateAndSendOtp({
      user,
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
        resendCooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// Verify Mobile OTP
// ==========================================

export const verifyMobileOtp = async (req, res, next) => {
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

    const user = await User.findOne({ mobile }).select("+otpHash");

    if (!user) {
      return errorResponse(res, {
        statusCode: 404,
        message: "User not found.",
      });
    }

    if (!validateMembershipNumber(user, req.body.membershipNumber)) {
      return errorResponse(res, {
        statusCode: 403,
        message: "Invalid or missing membership number.",
      });
    }

    const result = await verifyUserOtp({
      user,
      otp,
      channel: "mobile",
    });

    if (!result.success) {
      return errorResponse(res, {
        statusCode: result.statusCode,
        message: result.message,
      });
    }

    const sessionData = await createUserSession({
      user: result.user,
      req,
      res,
    });

    return successResponse(res, {
      message: "Mobile OTP verified. Login successful.",
      data: {
        user: result.user,
        accessToken: sessionData.accessToken,
        sessionId: sessionData.session.sessionId,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// Refresh Access Token
// ==========================================

export const refreshAccessToken = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.userRefreshToken;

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
      decoded.role !== "user" ||
      !decoded.sessionId
    ) {
      clearUserRefreshTokenCookie(res);

      return errorResponse(res, {
        statusCode: 401,
        message: "Invalid refresh token.",
      });
    }

    const session = await UserSession.findOne({
      user: decoded.id,
      sessionId: decoded.sessionId,
      isActive: true,
      expiresAt: { $gt: new Date() },
    }).select("+refreshTokenHash");

    if (!session) {
      clearUserRefreshTokenCookie(res);

      return errorResponse(res, {
        statusCode: 401,
        message: "User session is invalid or expired.",
      });
    }

    const submittedHash = hashRefreshToken(refreshToken);

    const storedBuffer = Buffer.from(
      session.refreshTokenHash,
      "hex",
    );

    const submittedBuffer = Buffer.from(
      submittedHash,
      "hex",
    );

    const isMatching =
      storedBuffer.length === submittedBuffer.length &&
      crypto.timingSafeEqual(storedBuffer, submittedBuffer);

    if (!isMatching) {
      await revokeUserSession(session, "admin_action");
      clearUserRefreshTokenCookie(res);

      return errorResponse(res, {
        statusCode: 401,
        message: "Invalid refresh token.",
      });
    }

    const user = await User.findById(decoded.id);

    if (!user) {
      await revokeUserSession(session, "admin_action");
      clearUserRefreshTokenCookie(res);

      return errorResponse(res, {
        statusCode: 401,
        message: "User account not found.",
      });
    }

    const tokens = generateUserTokens({
      user,
      sessionId: session.sessionId,
    });

    session.refreshTokenHash = hashRefreshToken(
      tokens.refreshToken,
    );

    session.expiresAt = getUserSessionExpiry();
    session.lastActivityAt = new Date();

    await session.save();

    setUserRefreshTokenCookie(res, tokens.refreshToken);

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
      clearUserRefreshTokenCookie(res);

      return errorResponse(res, {
        statusCode: 401,
        message: "Invalid or expired refresh token.",
      });
    }

    next(error);
  }
};

// ==========================================
// Logout Current Session
// ==========================================

export const logoutUser = async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.userRefreshToken;

    if (refreshToken) {
      try {
        const decoded = jwt.verify(
          refreshToken,
          process.env.JWT_REFRESH_SECRET,
        );

        if (
          decoded.role === "user" &&
          decoded.tokenType === "refresh" &&
          decoded.sessionId
        ) {
          const session = await UserSession.findOne({
            user: decoded.id,
            sessionId: decoded.sessionId,
            isActive: true,
          });

          if (session) {
            await revokeUserSession(session, "logout");
          }
        }
      } catch {
        // Clear the cookie even if the token is invalid.
      }
    }

    clearUserRefreshTokenCookie(res);

    return successResponse(res, {
      message: "Logged out successfully.",
    });
  } catch (error) {
    next(error);
  }
};

// ==========================================
// Logout All Sessions
// ==========================================

export const logoutAllUserSessions = async (req, res, next) => {
  try {
    await revokeAllUserSessions(req.user._id, "logout_all");

    clearUserRefreshTokenCookie(res);

    return successResponse(res, {
      message: "All User sessions logged out successfully.",
    });
  } catch (error) {
    next(error);
  }
};
