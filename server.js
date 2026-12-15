
import "./config/dns.js";

import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";

import connectDB from "./config/db.js";

import swaggerRoutes from "./routes/swaggerRoutes.js";
import adminAuthRoutes from "./routes/adminAuthRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import userAuthRoutes from "./routes/userAuthRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminUserRoutes from "./routes/adminUserRoutes.js";

import errorHandler from "./middlewares/errorHandler.js";

// Connect Database

await connectDB();

const app = express();

// Trust Reverse Proxy

app.set("trust proxy", 1);

// Allowed Origins

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
  process.env.FRONTEND_URL,
]
  .filter(Boolean)
  .map((origin) => origin.replace(/\/$/, ""));

// CORS Configuration

const corsOptions = {
  origin(origin, callback) {
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin.replace(/\/$/, ""))) {
      return callback(null, true);
    }

    const error = new Error("Not allowed by CORS.");
    error.statusCode = 403;

    return callback(error);
  },

  credentials: true,
};

// Global Rate Limiter

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,

  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

// Middlewares

app.use(helmet());
app.use(compression());
app.use(cors(corsOptions));
app.use(limiter);

app.use(
  express.json({
    limit: "10mb",
  }),
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "10mb",
  }),
);

app.use(cookieParser());

// Morgan

if (process.env.NODE_ENV !== "production") {
  app.use(morgan("dev"));
}

// Health Check

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Online Election Backend API",
    company: "SaaScraft Studio (India) Pvt. Ltd.",
    version: "1.0.0",
  });
});

// Swagger
app.use("/api-docs", swaggerRoutes);

// Admin Authentication Routes
app.use("/api/admin/auth", adminAuthRoutes);

// Admin Profile Routes
app.use("/api/admin", adminRoutes);

// Admin User Management Routes
app.use("/api/admin/users", adminUserRoutes);

// User Authentication Routes
app.use("/api/user/auth", userAuthRoutes);

// User Routes
app.use("/api/user", userRoutes);

// 404 Route
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// Global Error Handler
app.use(errorHandler);

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
