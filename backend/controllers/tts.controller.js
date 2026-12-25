import {
  getConfiguredVoices,
  isElevenLabsConfigured,
  synthesizeWithElevenLabs,
} from "../services/tts.service.js";
import { DEFAULT_VOICE_ID } from "../config/voices.js";

export const listVoices = async (req, res) => {
  try {
    const voices = await getConfiguredVoices();

    return res.status(200).json({
      success: true,
      provider: "elevenlabs",
      configured: isElevenLabsConfigured(),
      defaultVoiceId: DEFAULT_VOICE_ID,
      voices,
    });
  } catch (error) {
    console.error("List voices error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve voices.",
    });
  }
};

export const synthesizeSpeech = async (req, res) => {
  try {
    const { text, voiceId } = req.body || {};

    if (typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Text is required to generate speech.",
      });
    }

    const { audioBuffer, contentType } = await synthesizeWithElevenLabs({
      text,
      voiceId,
    });

    res.setHeader("Content-Type", contentType);
    res.setHeader("Content-Length", audioBuffer.length);
    res.setHeader("Cache-Control", "no-store");

    return res.status(200).send(audioBuffer);
  } catch (error) {
    const statusCode = error.statusCode || 500;
    return res.status(statusCode).json({
      success: false,
      message: error.message || "Unable to generate speech audio.",
    });
  }
};
