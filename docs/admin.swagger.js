
const adminPaths = {
  "/admin/me": {
    get: {
      tags: ["Admin"],
      summary: "Get Admin Profile",
      description:
        "Get the currently authenticated Admin profile.",
      security: [
        {
          bearerAuth: [],
        },
      ],
      responses: {
        200: {
          description: "Admin profile fetched successfully.",
        },
        401: {
          description: "Authentication required.",
        },
      },
    },
  },
};

export default adminPaths;
