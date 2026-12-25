import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
  listVoices,
  synthesizeSpeech,
} from "../controllers/tts.controller.js";

const router = express.Router();

// =============================================
// ELEVENLABS TEXT-TO-SPEECH
// =============================================

router.get("/voices", authMiddleware, listVoices);
router.post("/tts", authMiddleware, synthesizeSpeech);

export default router;
