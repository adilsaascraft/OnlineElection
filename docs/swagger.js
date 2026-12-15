
import swaggerJsdoc from "swagger-jsdoc";

import paths from "./index.js";
import schemas from "./schemas.js";

const options = {
  definition: {
    openapi: "3.0.3",

    info: {
      title: "Online Election API",
      version: "1.0.0",
      description:
        "Official REST API documentation for Online Election Backend.",
    },

    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}/api`,
        description: "Local Development",
      },
      ...(process.env.API_BASE_URL
        ? [
            {
              url: `${process.env.API_BASE_URL}/api`,
              description: "Production",
            },
          ]
        : []),
    ],

    tags: [
      {
        name: "Admin Authentication",
        description: "Admin registration and OTP-based authentication.",
      },
      {
        name: "Admin",
        description: "Admin profile and management APIs.",
      },
      {
        name: "User Authentication",
        description: "User registration and OTP-based authentication.",
      },
      {
        name: "User",
        description: "Authenticated User APIs.",
      },
      {
        name: "Admin User Management",
        description: "Admin APIs for managing Users and their sessions.",
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },

        refreshCookie: {
          type: "apiKey",
          in: "cookie",
          name: "refreshToken",
          description: "Admin HTTP-only refresh token cookie.",
        },

        userRefreshCookie: {
          type: "apiKey",
          in: "cookie",
          name: "userRefreshToken",
          description: "User HTTP-only refresh token cookie.",
        },
      },

      schemas,
    },

    paths,
  },

  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
