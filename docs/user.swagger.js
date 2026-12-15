
const userPaths = {
  "/user/me": {
    get: {
      tags: ["User"],
      summary: "Get User Profile",
      description: "Get the currently authenticated User profile.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: "User profile fetched successfully." },
        401: { description: "Authentication required." },
      },
    },
  },

  "/user/sessions": {
    get: {
      tags: ["User"],
      summary: "Get User Sessions",
      description: "Get the current User's session history.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: "Sessions fetched successfully." },
        401: { description: "Authentication required." },
      },
    },
  },

  "/user/logout-all": {
    post: {
      tags: ["User"],
      summary: "Logout All Sessions",
      description: "Revoke all active sessions for the authenticated User.",
      security: [{ bearerAuth: [] }],
      responses: {
        200: { description: "All sessions logged out successfully." },
        401: { description: "Authentication required." },
      },
    },
  },
};

export default userPaths;
