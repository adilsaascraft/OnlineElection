
import examples from "./examples.js";

const userAuthPaths = {
  "/user/auth/register": {
    post: {
      tags: ["User Authentication"],
      summary: "Register User",
      description: "Register a User with name and email. Mobile and membership number are optional.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/RegisterUser",
            },
            example: examples.registerUser,
          },
        },
      },
      responses: {
        201: { description: "User registered successfully." },
        400: { description: "Validation error." },
        409: { description: "User already exists." },
      },
    },
  },

  "/user/auth/email/send-otp": {
    post: {
      tags: ["User Authentication"],
      summary: "Send Email OTP",
      description: "Send login OTP to the registered User email. Membership number is required only when stored on the User record.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/EmailOtpRequest",
            },
            example: examples.userEmailOtpRequest,
          },
        },
      },
      responses: {
        200: { description: "OTP sent successfully." },
        403: { description: "Invalid or missing membership number." },
        404: { description: "User not found." },
        429: { description: "OTP cooldown or rate limit active." },
      },
    },
  },

  "/user/auth/email/verify-otp": {
    post: {
      tags: ["User Authentication"],
      summary: "Verify Email OTP",
      description: "Verify OTP and create a User session.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/EmailOtpVerify",
            },
            example: examples.userEmailOtpVerify,
          },
        },
      },
      responses: {
        200: { description: "Login successful. Refresh cookie is set." },
        400: { description: "Invalid or expired OTP." },
        403: { description: "Invalid or missing membership number." },
        423: { description: "OTP temporarily locked." },
      },
    },
  },

  "/user/auth/mobile/send-otp": {
    post: {
      tags: ["User Authentication"],
      summary: "Send Mobile OTP",
      description: "Send OTP to a registered mobile number. Membership number is required only when stored on the User record.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/MobileOtpRequest",
            },
            example: examples.userMobileOtpRequest,
          },
        },
      },
      responses: {
        200: { description: "OTP sent successfully." },
        403: { description: "Invalid or missing membership number." },
        404: { description: "User not found or mobile not registered." },
        429: { description: "OTP cooldown or rate limit active." },
      },
    },
  },

  "/user/auth/mobile/verify-otp": {
    post: {
      tags: ["User Authentication"],
      summary: "Verify Mobile OTP",
      description: "Verify mobile OTP and create a User session.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/MobileOtpVerify",
            },
            example: examples.userMobileOtpVerify,
          },
        },
      },
      responses: {
        200: { description: "Login successful. Refresh cookie is set." },
        400: { description: "Invalid or expired OTP." },
        403: { description: "Invalid or missing membership number." },
        423: { description: "OTP temporarily locked." },
      },
    },
  },

  "/user/auth/refresh": {
    post: {
      tags: ["User Authentication"],
      summary: "Refresh Access Token",
      description: "Rotate the refresh token using the active User session.",
      security: [],
      responses: {
        200: { description: "Access token refreshed successfully." },
        401: { description: "Invalid, revoked or expired session." },
      },
    },
  },

  "/user/auth/logout": {
    post: {
      tags: ["User Authentication"],
      summary: "Logout User",
      description: "Revoke the current User session and clear the refresh cookie.",
      security: [],
      responses: {
        200: { description: "Logged out successfully." },
      },
    },
  },
};

export default userAuthPaths;
