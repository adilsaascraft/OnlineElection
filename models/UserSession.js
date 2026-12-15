
import mongoose from "mongoose";

const UserSessionSchema = new mongoose.Schema(
  {
    // User Reference
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Session Information
    sessionId: {
      type: String,
      required: true,
      unique: true,
    },

    refreshTokenHash: {
      type: String,
      required: true,
      select: false,
    },

    // Device Information
    deviceId: {
      type: String,
      trim: true,
      default: null,
    },

    deviceName: {
      type: String,
      trim: true,
      default: null,
    },

    browser: {
      type: String,
      trim: true,
      default: null,
    },

    operatingSystem: {
      type: String,
      trim: true,
      default: null,
    },

    platform: {
      type: String,
      trim: true,
      default: null,
    },

    appVersion: {
      type: String,
      trim: true,
      default: null,
    },

    // Network Information
    ipAddress: {
      type: String,
      default: null,
    },

    location: {
      type: String,
      default: null,
    },

    userAgent: {
      type: String,
      default: null,
    },

    // Session Status
    isActive: {
      type: Boolean,
      default: true,
    },

    lastActivityAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      required: true,
    },

    loggedOutAt: {
      type: Date,
      default: null,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    revokeReason: {
      type: String,
      enum: [
        "logout",
        "logout_all",
        "password_changed",
        "admin_action",
        "expired",
        "new_login",
      ],
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Only one active session per user
UserSessionSchema.index(
  { user: 1 },
  {
    unique: true,
    partialFilterExpression: {
      isActive: true,
    },
  },
);

// User session history
UserSessionSchema.index({
  user: 1,
  createdAt: -1,
});

// Session expiry lookup
UserSessionSchema.index({
  expiresAt: 1,
});

// Virtual: Session Expiry
UserSessionSchema.virtual("isExpired").get(function () {
  return Boolean(
    this.expiresAt &&
    this.expiresAt.getTime() <= Date.now()
  );
});

// Update last activity
UserSessionSchema.methods.touch = async function () {
  const now = new Date();

  if (
    !this.lastActivityAt ||
    now.getTime() - this.lastActivityAt.getTime() >=
      5 * 60 * 1000
  ) {
    this.lastActivityAt = now;
    await this.save();
  }
};

// Revoke Session
UserSessionSchema.methods.revoke = async function (
  reason = "logout",
) {
  this.isActive = false;
  this.loggedOutAt = new Date();
  this.revokedAt = new Date();
  this.revokeReason = reason;

  await this.save();
};

// JSON Transform
UserSessionSchema.set("toJSON", {
  virtuals: true,

  transform(doc, ret) {
    delete ret.refreshTokenHash;
    delete ret.__v;

    return ret;
  },
});

const UserSession =
  mongoose.models.UserSession ||
  mongoose.model("UserSession", UserSessionSchema);

export default UserSession;
