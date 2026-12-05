import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
  register,
  login,
  getMe,
  updateProfile,
  logout,
} from "../controllers/auth.controller.js";

const router = express.Router();

// =============================================
// AUTHENTICATION
// =============================================

router.post("/register", register);
router.post("/login", login);

// =============================================
// USER PROFILE
// =============================================

router.get("/me", authMiddleware, getMe);
router.patch("/profile", authMiddleware, updateProfile);
router.post("/logout", authMiddleware, logout);

export default router;
