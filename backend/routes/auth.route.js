import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { uploadAvatar } from "../services/cloudinary.service.js";
import {
  register,
  login,
  getMe,
  updateProfile,
  logout,
  changePassword,
  updateAvatar,
  deleteAvatar,
  deleteAccount,
} from "../controllers/auth.controller.js";

const router = express.Router();

// =============================================
// AUTHENTICATION
// =============================================

router.post("/register", register);
router.post("/login", login);

// =============================================
// USER PROFILE & ACCOUNT
// =============================================

router.get("/me", authMiddleware, getMe);
router.patch("/profile", authMiddleware, updateProfile);
router.post(
  "/profile/avatar",
  authMiddleware,
  uploadAvatar.single("avatar"),
  updateAvatar,
);
router.delete("/profile/avatar", authMiddleware, deleteAvatar);
router.post("/change-password", authMiddleware, changePassword);
router.delete("/account", authMiddleware, deleteAccount);
router.post("/logout", authMiddleware, logout);

export default router;
