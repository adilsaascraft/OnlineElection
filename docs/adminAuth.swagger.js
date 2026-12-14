
import examples from "./examples.js";

const adminAuthPaths = {
  "/admin/auth/register": {
    post: {
      tags: ["Admin Authentication"],
      summary: "Public Admin Registration",
      description:
        "Register a new Admin using name, email and mobile.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/RegisterAdmin",
            },
            example: examples.registerAdmin,
          },
        },
      },
      responses: {
        201: {
          description: "Admin registered successfully.",
        },
        400: {
          description: "Validation error.",
        },
        409: {
          description: "Admin already exists.",
        },
      },
    },
  },

  "/admin/auth/email/send-otp": {
    post: {
      tags: ["Admin Authentication"],
      summary: "Send Email OTP",
      description:
        "Send login OTP to registered Admin email.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/EmailOtpRequest",
            },
            example: examples.emailOtpRequest,
          },
        },
      },
      responses: {
        200: {
          description: "OTP sent successfully.",
        },
        404: {
          description: "Admin not found.",
        },
        429: {
          description: "OTP cooldown or rate limit active.",
        },
      },
    },
  },

  "/admin/auth/email/verify-otp": {
    post: {
      tags: ["Admin Authentication"],
      summary: "Verify Email OTP",
      description:
        "Verify email OTP and authenticate Admin.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/EmailOtpVerify",
            },
            example: examples.emailOtpVerify,
          },
        },
      },
      responses: {
        200: {
          description:
            "OTP verified. Access token returned and refresh cookie set.",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/AuthResponse",
              },
            },
          },
        },
        400: {
          description: "Invalid or expired OTP.",
        },
        423: {
          description: "OTP temporarily locked.",
        },
      },
    },
  },

  "/admin/auth/mobile/send-otp": {
    post: {
      tags: ["Admin Authentication"],
      summary: "Send Mobile OTP",
      description:
        "Send login OTP to registered Admin mobile.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/MobileOtpRequest",
            },
            example: examples.mobileOtpRequest,
          },
        },
      },
      responses: {
        200: {
          description: "OTP sent successfully.",
        },
        404: {
          description: "Admin not found.",
        },
        429: {
          description: "OTP cooldown or rate limit active.",
        },
      },
    },
  },

  "/admin/auth/mobile/verify-otp": {
    post: {
      tags: ["Admin Authentication"],
      summary: "Verify Mobile OTP",
      description:
        "Verify mobile OTP and authenticate Admin.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              $ref: "#/components/schemas/MobileOtpVerify",
            },
            example: examples.mobileOtpVerify,
          },
        },
      },
      responses: {
        200: {
          description:
            "OTP verified. Access token returned and refresh cookie set.",
          content: {
            "application/json": {
              schema: {
                $ref: "#/components/schemas/AuthResponse",
              },
            },
          },
        },
        400: {
          description: "Invalid or expired OTP.",
        },
        423: {
          description: "OTP temporarily locked.",
        },
      },
    },
  },

  "/admin/auth/refresh": {
    post: {
      tags: ["Admin Authentication"],
      summary: "Refresh Access Token",
      description:
        "Generate a new access token using the refresh token cookie.",
      security: [],
      responses: {
        200: {
          description: "Access token refreshed.",
        },
        401: {
          description: "Invalid or expired refresh token.",
        },
      },
    },
  },

  "/admin/auth/logout": {
    post: {
      tags: ["Admin Authentication"],
      summary: "Admin Logout",
      description:
        "Clear the refresh token cookie from the client.",
      security: [],
      responses: {
        200: {
          description: "Logged out successfully.",
        },
      },
    },
  },
};

export default adminAuthPaths;
