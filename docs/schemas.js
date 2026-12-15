
export const schemas = {
  // ==========================================
  // Admin
  // ==========================================

  Admin: {
    type: "object",
    properties: {
      _id: {
        type: "string",
        example: "675abc123456789012345678",
      },
      name: {
        type: "string",
        example: "Asif Khan",
      },
      email: {
        type: "string",
        example: "admin@example.com",
      },
      mobile: {
        type: "string",
        example: "+919876543210",
      },
      lastLoginAt: {
        type: "string",
        format: "date-time",
        nullable: true,
      },
      loginCount: {
        type: "integer",
        example: 5,
      },
      createdAt: {
        type: "string",
        format: "date-time",
      },
      updatedAt: {
        type: "string",
        format: "date-time",
      },
    },
  },

  RegisterAdmin: {
    type: "object",
    required: ["name", "email", "mobile"],
    properties: {
      name: { type: "string", example: "Asif Khan" },
      email: { type: "string", example: "admin@example.com" },
      mobile: { type: "string", example: "+919876543210" },
    },
  },

  // ==========================================
  // User
  // ==========================================

  User: {
    type: "object",
    properties: {
      _id: {
        type: "string",
        example: "675abc123456789012345678",
      },
      name: {
        type: "string",
        example: "Rahul Sharma",
      },
      email: {
        type: "string",
        example: "rahul@example.com",
      },
      mobile: {
        type: "string",
        nullable: true,
        example: "+919876543210",
      },
      membershipNumber: {
        type: "string",
        nullable: true,
        example: "MEM-2026-001",
      },
      lastLoginAt: {
        type: "string",
        format: "date-time",
        nullable: true,
      },
      loginCount: {
        type: "integer",
        example: 5,
      },
      createdAt: {
        type: "string",
        format: "date-time",
      },
      updatedAt: {
        type: "string",
        format: "date-time",
      },
    },
  },

  RegisterUser: {
    type: "object",
    required: ["name", "email"],
    properties: {
      name: {
        type: "string",
        example: "Rahul Sharma",
      },
      email: {
        type: "string",
        example: "rahul@example.com",
      },
      mobile: {
        type: "string",
        nullable: true,
        example: "+919876543210",
      },
      membershipNumber: {
        type: "string",
        nullable: true,
        example: "MEM-2026-001",
      },
    },
  },

  // ==========================================
  // OTP Requests
  // ==========================================

  EmailOtpRequest: {
    type: "object",
    required: ["email"],
    properties: {
      email: {
        type: "string",
        example: "admin@example.com",
      },
    },
  },

  MobileOtpRequest: {
    type: "object",
    required: ["mobile"],
    properties: {
      mobile: {
        type: "string",
        example: "+919876543210",
      },
    },
  },

  EmailOtpVerify: {
    type: "object",
    required: ["email", "otp"],
    properties: {
      email: {
        type: "string",
        example: "admin@example.com",
      },
      otp: {
        type: "string",
        example: "123456",
      },
    },
  },

  MobileOtpVerify: {
    type: "object",
    required: ["mobile", "otp"],
    properties: {
      mobile: {
        type: "string",
        example: "+919876543210",
      },
      otp: {
        type: "string",
        example: "123456",
      },
    },
  },

  UserEmailOtpRequest: {
    type: "object",
    required: ["email"],
    properties: {
      email: {
        type: "string",
        example: "rahul@example.com",
      },
      membershipNumber: {
        type: "string",
        example: "MEM-2026-001",
        description: "Required only if the User record has a membership number.",
      },
    },
  },

  UserMobileOtpRequest: {
    type: "object",
    required: ["mobile"],
    properties: {
      mobile: {
        type: "string",
        example: "+919876543210",
      },
      membershipNumber: {
        type: "string",
        example: "MEM-2026-001",
        description: "Required only if the User record has a membership number.",
      },
    },
  },

  UserEmailOtpVerify: {
    type: "object",
    required: ["email", "otp"],
    properties: {
      email: {
        type: "string",
        example: "rahul@example.com",
      },
      membershipNumber: {
        type: "string",
        example: "MEM-2026-001",
      },
      otp: {
        type: "string",
        example: "123456",
      },
    },
  },

  UserMobileOtpVerify: {
    type: "object",
    required: ["mobile", "otp"],
    properties: {
      mobile: {
        type: "string",
        example: "+919876543210",
      },
      membershipNumber: {
        type: "string",
        example: "MEM-2026-001",
      },
      otp: {
        type: "string",
        example: "123456",
      },
    },
  },

  // ==========================================
  // Authentication Response
  // ==========================================

  AuthResponse: {
    type: "object",
    properties: {
      success: {
        type: "boolean",
        example: true,
      },
      message: {
        type: "string",
      },
      data: {
        type: "object",
        properties: {
          admin: {
            $ref: "#/components/schemas/Admin",
          },
          accessToken: {
            type: "string",
          },
        },
      },
    },
  },

  UserAuthResponse: {
    type: "object",
    properties: {
      success: {
        type: "boolean",
        example: true,
      },
      message: {
        type: "string",
      },
      data: {
        type: "object",
        properties: {
          user: {
            $ref: "#/components/schemas/User",
          },
          accessToken: {
            type: "string",
          },
          sessionId: {
            type: "string",
          },
        },
      },
    },
  },

  ErrorResponse: {
    type: "object",
    properties: {
      success: {
        type: "boolean",
        example: false,
      },
      message: {
        type: "string",
        example: "Something went wrong.",
      },
    },
  },
};

export default schemas;
