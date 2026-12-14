
export const schemas = {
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
    },
  },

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
