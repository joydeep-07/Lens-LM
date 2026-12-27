import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
  getSettings,
  updateSettings,
  resetSettings,
} from "../controllers/settings.controller.js";

const router = express.Router();

// =============================================
// USER SETTINGS & PREFERENCES
// =============================================

router.get("/settings", authMiddleware, getSettings);
router.patch("/settings", authMiddleware, updateSettings);
router.post("/settings/reset", authMiddleware, resetSettings);

export default router;
