import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
  createChat,
  getChats,
  getChat,
  deleteChat,
  renameChat,
  pinChat,
  sendChatMessage,
  sendEphemeralMessage,
  clearAllChats,
  exportUserChats,
} from "../controllers/chat.controller.js";
import {
  uploadChatFiles,
  deleteChatFile,
  downloadChatFile,
  getUserFiles,
  triggerFileIndex,
} from "../controllers/file.controller.js";
import { upload } from "../services/cloudinary.service.js";

const router = express.Router();

// =============================================
// CHAT MANAGEMENT
// =============================================

router.post("/chats/ephemeral", authMiddleware, sendEphemeralMessage);
router.post("/chats", authMiddleware, createChat);
router.get("/chats", authMiddleware, getChats);
router.delete("/chats", authMiddleware, clearAllChats);
router.get("/privacy/export", authMiddleware, exportUserChats);
router.get("/files", authMiddleware, getUserFiles);

router.get("/chats/:chatId", authMiddleware, getChat);
router.delete("/chats/:chatId", authMiddleware, deleteChat);
router.patch("/chats/:chatId/rename", authMiddleware, renameChat);
router.patch("/chats/:chatId/pin", authMiddleware, pinChat);
router.post("/chats/:chatId/messages", authMiddleware, sendChatMessage);

// =============================================
// FILE MANAGEMENT
// =============================================

router.post(
  "/chats/:chatId/files",
  authMiddleware,
  upload.array("files", 5),
  uploadChatFiles,
);

router.post(
  "/chats/:chatId/files/:fileId/index",
  authMiddleware,
  triggerFileIndex,
);

router.get(
  "/chats/:chatId/files/:fileId/download",
  authMiddleware,
  downloadChatFile,
);

router.delete("/chats/:chatId/files/:fileId", authMiddleware, deleteChatFile);

export default router;
