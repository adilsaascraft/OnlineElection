
import express from "express";

import authenticateAdmin from "../middlewares/authenticateAdmin.js";

import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getUserSessionHistory,
  revokeUserActiveSession,
} from "../controllers/adminUserController.js";

import asyncHandler from "../utils/asyncHandler.js";

const router = express.Router();

router.use(authenticateAdmin);

// Get All Users
router.get(
  "/",
  asyncHandler(getAllUsers),
);

// Get User By ID
router.get(
  "/:id",
  asyncHandler(getUserById),
);

// Update User
router.patch(
  "/:id",
  asyncHandler(updateUser),
);

// Delete User
router.delete(
  "/:id",
  asyncHandler(deleteUser),
);

// Get User Session History
router.get(
  "/:id/sessions",
  asyncHandler(getUserSessionHistory),
);

// Revoke User Sessions
router.post(
  "/:id/revoke-sessions",
  asyncHandler(revokeUserActiveSession),
);

export default router;
