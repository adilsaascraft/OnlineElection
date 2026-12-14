
import express from "express";

import authenticateAdmin from "../middlewares/authenticateAdmin.js";

import {
  getAdminProfile,
} from "../controllers/adminController.js";

import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

// All routes below require Admin authentication

router.use(authenticateAdmin);

// Get Admin Profile

router.get(
  "/me",
  asyncHandler(getAdminProfile),
);

export default router;
