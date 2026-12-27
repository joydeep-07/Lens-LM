// controllers/chat.controller.js
import { getRagAnswer, deleteChatChunks } from "../services/rag.service.js";
import { deleteFromCloudinary } from "../services/cloudinary.service.js";
import { getEffectiveUserSettings } from "../services/settings.service.js";
import { resolveProviderModel } from "../config/models.js";

import Chat from "../models/chat.model.js";
import DocumentChunk from "../models/document-chunk.model.js";

const isValidObjectId = (id) => /^[a-f\d]{24}$/i.test(String(id || ""));

export const createChat = async (req, res) => {
  try {
    const title =
      typeof req.body?.title === "string" ? req.body.title.trim() : "New Chat";

    if (title.length > 200) {
      return res.status(400).json({
        success: false,
        message: "Chat title is too long.",
      });
    }

    const chat = await Chat.create({
      user: req.user._id,
      title: title || "New Chat",
      messages: [],
      files: [],
    });

    return res.status(201).json({
      success: true,
      chat: {
        id: chat._id,
        title: chat.title,
        messages: chat.messages,
        files: chat.files,
        createdAt: chat.createdAt,
      },
    });
  } catch (error) {
    console.error("Create chat error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to create chat.",
    });
  }
};

export const getChats = async (req, res) => {
  try {
    const chats = await Chat.find({
      user: req.user._id,
    })
      .select("title createdAt updatedAt lastMessageAt pinned")
      .sort({ pinned: -1, updatedAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({
      success: true,
      chats,
    });
  } catch (error) {
    console.error("Get chats error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve chats.",
    });
  }
};

export const getChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!isValidObjectId(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID.",
      });
    }

    const chat = await Chat.findOne({
      _id: chatId,
      user: req.user._id,
    })
      .select("-files.storagePath")
      .lean();

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    return res.status(200).json({
      success: true,
      chat,
    });
  } catch (error) {
    console.error("Get chat error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve the chat.",
    });
  }
};

export const deleteChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!isValidObjectId(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID.",
      });
    }

    const chat = await Chat.findOne({
      _id: chatId,
      user: req.user._id,
    }).select("+files.storagePath");

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    await Promise.all(
      chat.files.map(async (file) => {
        try {
          await deleteFromCloudinary(file.storedName);
        } catch (error) {
          console.error("Cloudinary file cleanup error:", error.message);
        }
      }),
    );

    await deleteChatChunks(chat._id);
    await chat.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Chat deleted successfully.",
    });
  } catch (error) {
    console.error("Delete chat error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to delete the chat.",
    });
  }
};

export const sendChatMessage = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { message, model } = req.body;

    if (!isValidObjectId(chatId)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid chat ID." });
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Message content is required." });
    }

    const chat = await Chat.findOne({ _id: chatId, user: req.user._id });

    if (!chat) {
      return res
        .status(404)
        .json({ success: false, message: "Chat not found." });
    }

    const userSettings = await getEffectiveUserSettings(req.user._id);
    const shouldPersist = userSettings?.privacy?.saveChatHistory !== false;
    const trimmedMessage = message.trim();

    chat.messages.push({
      role: "user",
      content: trimmedMessage,
    });

    const selectedGroqModel = resolveProviderModel(
      model || userSettings?.ai?.defaultModel,
    );

    const ragResult = await getRagAnswer(
      chat,
      trimmedMessage,
      selectedGroqModel,
      { settings: userSettings, includeMetadata: true },
    );

    const aiResponseText = ragResult.text;
    const citations = ragResult.citations || [];
    const referencedFiles = (ragResult.referencedFileIds || []).filter((id) =>
      isValidObjectId(id),
    );

    chat.messages.push({
      role: "assistant",
      content: aiResponseText,
      referencedFiles,
    });

    if (shouldPersist) {
      chat.lastMessageAt = new Date();
      await chat.save();
    }

    return res.status(200).json({
      success: true,
      message: aiResponseText,
      messages: chat.messages,
      citations,
      persisted: shouldPersist,
    });
  } catch (error) {
    console.error("Chat message error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to process the AI response.",
    });
  }
};

export const sendEphemeralMessage = async (req, res) => {
  try {
    const { message, history = [], model } = req.body || {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "Message content is required." });
    }

    const userSettings = await getEffectiveUserSettings(req.user._id);
    const trimmedMessage = message.trim();

    const sanitizedHistory = Array.isArray(history)
      ? history
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string" &&
              m.content.trim(),
          )
          .slice(-40)
          .map((m) => ({
            role: m.role,
            content: m.content.trim().slice(0, 50000),
          }))
      : [];

    const pseudoChat = {
      _id: null,
      user: req.user._id,
      files: [],
      messages: [
        ...sanitizedHistory,
        { role: "user", content: trimmedMessage },
      ],
    };

    const selectedGroqModel = resolveProviderModel(
      model || userSettings?.ai?.defaultModel,
    );

    const ragResult = await getRagAnswer(
      pseudoChat,
      trimmedMessage,
      selectedGroqModel,
      { settings: userSettings, includeMetadata: true },
    );

    return res.status(200).json({
      success: true,
      message: ragResult.text,
      citations: [],
      persisted: false,
    });
  } catch (error) {
    console.error("Ephemeral chat message error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to process the AI response.",
    });
  }
};

export const clearAllChats = async (req, res) => {
  try {
    const userChats = await Chat.find({ user: req.user._id })
      .select("files.storedName")
      .lean();

    const cloudDeletes = [];
    for (const chat of userChats) {
      for (const file of chat.files || []) {
        if (file?.storedName) {
          cloudDeletes.push(deleteFromCloudinary(file.storedName));
        }
      }
    }

    await Promise.allSettled(cloudDeletes);

    await Promise.all([
      DocumentChunk.deleteMany({ userId: req.user._id }),
      Chat.deleteMany({ user: req.user._id }),
    ]);

    return res.status(200).json({
      success: true,
      deletedCount: userChats.length,
      message: "All conversations have been deleted.",
    });
  } catch (error) {
    console.error("Clear all chats error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to delete all conversations.",
    });
  }
};

export const exportUserChats = async (req, res) => {
  try {
    const chats = await Chat.find({ user: req.user._id })
      .select("-files.storagePath -files.storedName")
      .sort({ createdAt: -1 })
      .lean();

    const exportPayload = {
      exportedAt: new Date().toISOString(),
      application: "Lens LM",
      totalChats: chats.length,
      chats: chats.map((chat) => ({
        id: String(chat._id),
        title: chat.title,
        pinned: Boolean(chat.pinned),
        createdAt: chat.createdAt,
        updatedAt: chat.updatedAt,
        lastMessageAt: chat.lastMessageAt,
        files: (chat.files || []).map((f) => ({
          id: String(f._id),
          originalName: f.originalName,
          mimeType: f.mimeType,
          size: f.size,
          uploadedAt: f.uploadedAt,
          processingStatus: f.processingStatus,
        })),
        messages: (chat.messages || []).map((m) => ({
          id: String(m._id),
          role: m.role,
          content: m.content,
          createdAt: m.createdAt,
        })),
      })),
    };

    res.setHeader("Content-Type", "application/json");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="lens-lm-chats-${new Date().toISOString().slice(0, 10)}.json"`,
    );

    return res.status(200).send(JSON.stringify(exportPayload, null, 2));
  } catch (error) {
    console.error("Export chats error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to export conversations.",
    });
  }
};

export const renameChat = async (req, res) => {
  try {
    const { chatId } = req.params;
    const { title } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid chat title.",
      });
    }

    const chat = await Chat.findOne({ _id: chatId, user: req.user._id });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    chat.title = title.trim();
    await chat.save();

    return res.status(200).json({
      success: true,
      message: "Chat renamed successfully.",
      chat,
    });
  } catch (error) {
    console.error("Rename chat error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to rename the chat.",
    });
  }
};

export const pinChat = async (req, res) => {
  try {
    const { chatId } = req.params;

    if (!isValidObjectId(chatId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid chat ID.",
      });
    }

    const chat = await Chat.findOne({ _id: chatId, user: req.user._id });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found.",
      });
    }

    chat.pinned = !chat.pinned;
    await chat.save();

    return res.status(200).json({
      success: true,
      pinned: chat.pinned,
      message: chat.pinned ? "Chat pinned." : "Chat unpinned.",
    });
  } catch (error) {
    console.error("Pin chat error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to update pin status.",
    });
  }
};
