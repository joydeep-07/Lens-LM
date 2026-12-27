import UserSettings from "../models/user-settings.model.js";
import { DEFAULT_MODEL_ID, SUPPORTED_MODEL_IDS } from "../config/models.js";
import { DEFAULT_VOICE_ID, VOICE_MAP } from "../config/voices.js";

export const DEFAULT_USER_SETTINGS = Object.freeze({
  general: {
    appearance: "dark",
    language: "en",
    fontSize: "medium",
    accentColor: "default",
    animations: true,
  },
  chat: {
    enterToSend: true,
    showTimestamps: false,
    autoScroll: true,
    markdownRendering: true,
    codeSyntaxHighlighting: true,
    defaultResponseLength: "medium",
    defaultResponseStyle: "balanced",
  },
  voice: {
    voiceOutput: true,
    selectedVoiceId: DEFAULT_VOICE_ID,
    selectedBrowserVoice: "",
    speechSpeed: "normal",
    autoReadResponses: false,
    voiceInput: true,
  },
  ai: {
    defaultModel: DEFAULT_MODEL_ID,
    creativity: 0.7,
    responseLength: "medium",
    contextAwareness: true,
    followSavedRules: true,
  },
  documents: {
    defaultDocumentView: "list",
    autoIndexDocuments: true,
    citationDisplay: true,
    sourcePreview: true,
    defaultSourcePanel: "open",
  },
  privacy: {
    saveChatHistory: true,
  },
});

const ENUM_VALIDATORS = {
  "general.appearance": new Set(["light", "dark", "system"]),
  "general.language": new Set(["en"]),
  "general.fontSize": new Set(["small", "medium", "large"]),
  "general.accentColor": new Set([
    "default",
    "blue",
    "emerald",
    "violet",
    "amber",
  ]),
  "chat.defaultResponseLength": new Set(["short", "medium", "long"]),
  "chat.defaultResponseStyle": new Set(["concise", "balanced", "detailed"]),
  "voice.speechSpeed": new Set(["slow", "normal", "fast"]),
  "ai.defaultModel": new Set(SUPPORTED_MODEL_IDS),
  "ai.responseLength": new Set(["short", "medium", "long"]),
  "documents.defaultDocumentView": new Set(["list", "grid"]),
  "documents.defaultSourcePanel": new Set(["open", "closed"]),
};

const BOOLEAN_FIELDS = new Set([
  "general.animations",
  "chat.enterToSend",
  "chat.showTimestamps",
  "chat.autoScroll",
  "chat.markdownRendering",
  "chat.codeSyntaxHighlighting",
  "voice.voiceOutput",
  "voice.autoReadResponses",
  "voice.voiceInput",
  "ai.contextAwareness",
  "ai.followSavedRules",
  "documents.autoIndexDocuments",
  "documents.citationDisplay",
  "documents.sourcePreview",
  "privacy.saveChatHistory",
]);

const ALLOWED_SECTIONS = new Set(Object.keys(DEFAULT_USER_SETTINGS));

const isPlainObject = (val) =>
  typeof val === "object" && val !== null && !Array.isArray(val);

export const mergeWithDefaults = (doc) => {
  const result = {};
  for (const section of Object.keys(DEFAULT_USER_SETTINGS)) {
    result[section] = {
      ...DEFAULT_USER_SETTINGS[section],
      ...(isPlainObject(doc?.[section]) ? doc[section] : {}),
    };
  }
  return result;
};

/**
 * Validates a partial settings PATCH payload and returns MongoDB dot-notation `$set` updates.
 */
export const validateSettingsPatch = (body) => {
  if (!isPlainObject(body)) {
    return { valid: false, message: "Settings payload must be a JSON object." };
  }

  const sections = Object.keys(body);
  if (sections.length === 0) {
    return { valid: false, message: "No settings fields provided." };
  }

  const setUpdates = {};

  for (const section of sections) {
    if (!ALLOWED_SECTIONS.has(section)) {
      return {
        valid: false,
        message: `Unsupported settings section: "${section}".`,
      };
    }

    const sectionPayload = body[section];
    if (!isPlainObject(sectionPayload)) {
      return {
        valid: false,
        message: `Settings section "${section}" must be an object.`,
      };
    }

    const allowedKeys = Object.keys(DEFAULT_USER_SETTINGS[section]);
    const submittedKeys = Object.keys(sectionPayload);

    for (const key of submittedKeys) {
      if (!allowedKeys.includes(key)) {
        return {
          valid: false,
          message: `Unsupported setting "${section}.${key}".`,
        };
      }

      const path = `${section}.${key}`;
      const value = sectionPayload[key];

      if (ENUM_VALIDATORS[path]) {
        if (typeof value !== "string" || !ENUM_VALIDATORS[path].has(value)) {
          return {
            valid: false,
            message: `Invalid value for "${path}".`,
          };
        }
        setUpdates[path] = value;
      } else if (BOOLEAN_FIELDS.has(path)) {
        if (typeof value !== "boolean") {
          return {
            valid: false,
            message: `"${path}" must be a boolean.`,
          };
        }
        setUpdates[path] = value;
      } else if (path === "voice.selectedVoiceId") {
        if (typeof value !== "string" || !VOICE_MAP.has(value.trim())) {
          return {
            valid: false,
            message: "Selected ElevenLabs voice is not supported.",
          };
        }
        setUpdates[path] = value.trim();
      } else if (path === "voice.selectedBrowserVoice") {
        if (typeof value !== "string" || value.length > 250) {
          return {
            valid: false,
            message: "Selected voice must be a string up to 250 characters.",
          };
        }
        setUpdates[path] = value.trim();
      } else if (path === "ai.creativity") {
        if (
          typeof value !== "number" ||
          !Number.isFinite(value) ||
          value < 0 ||
          value > 1.2
        ) {
          return {
            valid: false,
            message: "Response creativity must be a number between 0 and 1.2.",
          };
        }
        setUpdates[path] = Math.round(value * 100) / 100;
      }
    }
  }

  if (Object.keys(setUpdates).length === 0) {
    return { valid: false, message: "No valid settings fields provided." };
  }

  return { valid: true, updates: setUpdates };
};

export const getOrCreateUserSettings = async (userId) => {
  const existing = await UserSettings.findOne({ user: userId }).lean();
  if (existing) {
    return mergeWithDefaults(existing);
  }

  try {
    const created = await UserSettings.findOneAndUpdate(
      { user: userId },
      { $setOnInsert: { user: userId, ...DEFAULT_USER_SETTINGS } },
      {
        returnDocument: "after",
        upsert: true,
        setDefaultsOnInsert: true,
      },
    ).lean();

    return mergeWithDefaults(created);
  } catch (error) {
    if (error?.code === 11000) {
      const retry = await UserSettings.findOne({ user: userId }).lean();
      return mergeWithDefaults(retry);
    }
    throw error;
  }
};

export const getEffectiveUserSettings = async (userId) => {
  if (!userId) return mergeWithDefaults(null);
  try {
    const doc = await UserSettings.findOne({ user: userId }).lean();
    return mergeWithDefaults(doc);
  } catch (error) {
    console.error("[Settings] Failed to read user settings:", error.message);
    return mergeWithDefaults(null);
  }
};

export const buildResponseStyleInstructions = (settings) => {
  const length =
    settings?.ai?.responseLength ||
    settings?.chat?.defaultResponseLength ||
    "medium";
  const style = settings?.chat?.defaultResponseStyle || "balanced";

  const lengthMap = {
    short:
      "Keep responses brief and to the point (typically 1-2 short paragraphs or a few concise bullets).",
    medium:
      "Provide moderately sized responses with clear explanations and appropriate structure.",
    long:
      "Provide thorough, comprehensive responses covering nuances, context, and detailed examples where helpful.",
  };

  const styleMap = {
    concise: "Use a direct, minimal, no-fluff tone.",
    balanced: "Use a clear, approachable, well-balanced tone.",
    detailed:
      "Use an explanatory, in-depth tone with step-by-step reasoning when helpful.",
  };

  const maxTokensMap = {
    short: 600,
    medium: 1800,
    long: 3200,
  };

  const instruction = `### User Response Preferences\n- Length: ${lengthMap[length] || lengthMap.medium}\n- Style: ${styleMap[style] || styleMap.balanced}`;

  return {
    instruction,
    maxTokens: maxTokensMap[length] || 1800,
    temperature:
      typeof settings?.ai?.creativity === "number"
        ? Math.min(1.2, Math.max(0, settings.ai.creativity))
        : 0.7,
    contextAwareness: settings?.ai?.contextAwareness !== false,
    followSavedRules: settings?.ai?.followSavedRules !== false,
    citationDisplay: settings?.documents?.citationDisplay !== false,
  };
};
