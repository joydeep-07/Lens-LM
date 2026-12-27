import mongoose from "mongoose";
import { DEFAULT_MODEL_ID, SUPPORTED_MODEL_IDS } from "../config/models.js";

const userSettingsSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    general: {
      appearance: {
        type: String,
        enum: ["light", "dark", "system"],
        default: "dark",
      },
      language: {
        type: String,
        enum: ["en"],
        default: "en",
      },
      fontSize: {
        type: String,
        enum: ["small", "medium", "large"],
        default: "medium",
      },
      accentColor: {
        type: String,
        enum: ["default", "blue", "emerald", "violet", "amber"],
        default: "default",
      },
      animations: {
        type: Boolean,
        default: true,
      },
    },

    chat: {
      enterToSend: {
        type: Boolean,
        default: true,
      },
      showTimestamps: {
        type: Boolean,
        default: false,
      },
      autoScroll: {
        type: Boolean,
        default: true,
      },
      markdownRendering: {
        type: Boolean,
        default: true,
      },
      codeSyntaxHighlighting: {
        type: Boolean,
        default: true,
      },
      defaultResponseLength: {
        type: String,
        enum: ["short", "medium", "long"],
        default: "medium",
      },
      defaultResponseStyle: {
        type: String,
        enum: ["concise", "balanced", "detailed"],
        default: "balanced",
      },
    },

    voice: {
      voiceOutput: {
        type: Boolean,
        default: true,
      },
      selectedVoiceId: {
        type: String,
        trim: true,
        maxlength: 100,
        default: "JBFqnCBsd6RMkjVDRZzb",
      },
      selectedBrowserVoice: {
        type: String,
        trim: true,
        maxlength: 250,
        default: "",
      },
      speechSpeed: {
        type: String,
        enum: ["slow", "normal", "fast"],
        default: "normal",
      },
      autoReadResponses: {
        type: Boolean,
        default: false,
      },
      voiceInput: {
        type: Boolean,
        default: true,
      },
    },

    ai: {
      defaultModel: {
        type: String,
        enum: SUPPORTED_MODEL_IDS,
        default: DEFAULT_MODEL_ID,
      },
      creativity: {
        type: Number,
        min: 0,
        max: 1.2,
        default: 0.7,
      },
      responseLength: {
        type: String,
        enum: ["short", "medium", "long"],
        default: "medium",
      },
      contextAwareness: {
        type: Boolean,
        default: true,
      },
      followSavedRules: {
        type: Boolean,
        default: true,
      },
    },

    documents: {
      defaultDocumentView: {
        type: String,
        enum: ["list", "grid"],
        default: "list",
      },
      autoIndexDocuments: {
        type: Boolean,
        default: true,
      },
      citationDisplay: {
        type: Boolean,
        default: true,
      },
      sourcePreview: {
        type: Boolean,
        default: true,
      },
      defaultSourcePanel: {
        type: String,
        enum: ["open", "closed"],
        default: "open",
      },
    },

    privacy: {
      saveChatHistory: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: "throw",
  },
);

const UserSettings = mongoose.model("UserSettings", userSettingsSchema);

export default UserSettings;
