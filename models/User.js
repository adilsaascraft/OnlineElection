
import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    // Basic Information
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },

    email: {
      type: String,
      required: [true, "Email is required."],
      trim: true,
      lowercase: true,
      unique: true,
      maxlength: 150,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        "Please enter a valid email address.",
      ],
    },

    mobile: {
      type: String,
      trim: true,
      default: undefined,
      set(value) {
        if (typeof value !== "string") return undefined;

        const normalized = value.trim();
        return normalized || undefined;
      },
      match: [
        /^\+?[1-9]\d{7,14}$/,
        "Please enter a valid mobile number.",
      ],
    },

    membershipNumber: {
      type: String,
      trim: true,
      default: undefined,
      maxlength: 50,
      set(value) {
        if (typeof value !== "string") return undefined;

        const normalized = value.trim();
        return normalized || undefined;
      },
    },

    // OTP Authentication
    otpHash: {
      type: String,
      select: false,
      default: null,
    },

    otpExpiresAt: {
      type: Date,
      default: null,
    },

    otpAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },

    otpLastSentAt: {
      type: Date,
      default: null,
    },

    otpLockedUntil: {
      type: Date,
      default: null,
    },

    otpChannel: {
      type: String,
      enum: ["email", "mobile", null],
      default: null,
    },

    // Login Information
    lastLoginAt: {
      type: Date,
      default: null,
    },

    loginCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

// Unique mobile number only when provided
UserSchema.index(
  { mobile: 1 },
  {
    unique: true,
    partialFilterExpression: {
      mobile: { $type: "string" },
    },
  },
);

// Virtual: OTP Lock Status
UserSchema.virtual("isOtpLocked").get(function () {
  return Boolean(
    this.otpLockedUntil &&
    this.otpLockedUntil.getTime() > Date.now()
  );
});

// JSON Transform
UserSchema.set("toJSON", {
  virtuals: true,

  transform(doc, ret) {
    delete ret.otpHash;
    delete ret.__v;

    return ret;
  },
});

const User =
  mongoose.models.User ||
  mongoose.model("User", UserSchema);

export default User;
