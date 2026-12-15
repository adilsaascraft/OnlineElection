
import express from "express";

import authenticateUser from "../middlewares/authenticateUser.js";

import {
  getUserProfile,
  getUserSessions,
} from "../controllers/userController.js";

import {
  logoutAllUserSessions,
} from "../controllers/userAuthController.js";

import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.use(authenticateUser);

router.get(
  "/me",
  asyncHandler(getUserProfile),
);

router.get(
  "/sessions",
  asyncHandler(getUserSessions),
);

router.post(
  "/logout-all",
  asyncHandler(logoutAllUserSessions),
);

export default router;
