
import mongoose from "mongoose";

const AdminSchema = new mongoose.Schema(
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
      required: [true, "Mobile is required."],
      trim: true,
      unique: true,
      match: [
        /^\+?[1-9]\d{7,14}$/,
        "Please enter a valid mobile number.",
      ],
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

// Virtual: OTP Lock Status
AdminSchema.virtual("isOtpLocked").get(function () {
  return Boolean(
    this.otpLockedUntil &&
    this.otpLockedUntil.getTime() > Date.now()
  );
});

// JSON Transform
AdminSchema.set("toJSON", {
  virtuals: true,

  transform(doc, ret) {
    delete ret.otpHash;
    delete ret.__v;

    return ret;
  },
});

// Export
const Admin =
  mongoose.models.Admin ||
  mongoose.model("Admin", AdminSchema);

export default Admin;
