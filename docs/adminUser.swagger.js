
const adminUserPaths = {
  "/admin/users": {
    get: {
      tags: ["Admin User Management"],
      summary: "Get All Users",
      description: "Get Users with pagination, search, sorting and mobile availability filtering.",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          in: "query",
          name: "page",
          schema: { type: "integer", default: 1 },
        },
        {
          in: "query",
          name: "limit",
          schema: { type: "integer", default: 10 },
        },
        {
          in: "query",
          name: "search",
          schema: { type: "string" },
        },
        {
          in: "query",
          name: "hasMobile",
          schema: { type: "boolean" },
        },
        {
          in: "query",
          name: "sortBy",
          schema: {
            type: "string",
            enum: ["name", "email", "createdAt", "lastLoginAt", "loginCount"],
          },
        },
        {
          in: "query",
          name: "sortOrder",
          schema: {
            type: "string",
            enum: ["asc", "desc"],
          },
        },
      ],
      responses: {
        200: { description: "Users fetched successfully." },
        401: { description: "Authentication required." },
      },
    },
  },

  "/admin/users/{id}": {
    get: {
      tags: ["Admin User Management"],
      summary: "Get User By ID",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "string" },
        },
      ],
      responses: {
        200: { description: "User fetched successfully." },
        400: { description: "Invalid User ID." },
        404: { description: "User not found." },
      },
    },

    patch: {
      tags: ["Admin User Management"],
      summary: "Update User",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "string" },
        },
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                name: { type: "string" },
                email: { type: "string" },
                mobile: { type: "string", nullable: true },
                membershipNumber: { type: "string", nullable: true },
              },
            },
          },
        },
      },
      responses: {
        200: { description: "User updated successfully." },
        400: { description: "Validation error." },
        404: { description: "User not found." },
        409: { description: "Duplicate email or mobile." },
      },
    },

    delete: {
      tags: ["Admin User Management"],
      summary: "Delete User",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "string" },
        },
      ],
      responses: {
        200: { description: "User deleted successfully." },
        404: { description: "User not found." },
      },
    },
  },

  "/admin/users/{id}/sessions": {
    get: {
      tags: ["Admin User Management"],
      summary: "Get User Session History",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "string" },
        },
      ],
      responses: {
        200: { description: "Session history fetched successfully." },
        404: { description: "User not found." },
      },
    },
  },

  "/admin/users/{id}/revoke-sessions": {
    post: {
      tags: ["Admin User Management"],
      summary: "Revoke User Sessions",
      security: [{ bearerAuth: [] }],
      parameters: [
        {
          in: "path",
          name: "id",
          required: true,
          schema: { type: "string" },
        },
      ],
      responses: {
        200: { description: "User sessions revoked successfully." },
        404: { description: "User not found." },
      },
    },
  },
};

export default adminUserPaths;
