import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
  getRules,
  upsertRules,
  deleteRules,
} from "../controllers/rules.controller.js";

const router = express.Router();

// =============================================
// USER CUSTOM RULES
// =============================================

router.get("/rules", authMiddleware, getRules);
router.post("/rules", authMiddleware, upsertRules);
router.patch("/rules", authMiddleware, upsertRules);
router.delete("/rules", authMiddleware, deleteRules);

export default router;
