import UserSettings from "../models/user-settings.model.js";
import { SUPPORTED_MODELS } from "../config/models.js";
import {
  DEFAULT_USER_SETTINGS,
  getOrCreateUserSettings,
  mergeWithDefaults,
  validateSettingsPatch,
} from "../services/settings.service.js";

const VALID_SECTIONS = new Set(Object.keys(DEFAULT_USER_SETTINGS));

// GET /api/auth/settings
export const getSettings = async (req, res) => {
  try {
    const settings = await getOrCreateUserSettings(req.user._id);

    return res.status(200).json({
      success: true,
      settings,
      supportedModels: SUPPORTED_MODELS,
    });
  } catch (error) {
    console.error("[Settings] Get error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to load your settings.",
    });
  }
};

// PATCH /api/auth/settings
export const updateSettings = async (req, res) => {
  try {
    const validation = validateSettingsPatch(req.body);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const updated = await UserSettings.findOneAndUpdate(
      { user: req.user._id },
      { $set: validation.updates },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).lean();

    return res.status(200).json({
      success: true,
      message: "Settings saved.",
      settings: mergeWithDefaults(updated),
      supportedModels: SUPPORTED_MODELS,
    });
  } catch (error) {
    console.error("[Settings] Update error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to save your settings.",
    });
  }
};

// POST /api/auth/settings/reset
export const resetSettings = async (req, res) => {
  try {
    const section = req.body?.section;
    let setPayload = { ...DEFAULT_USER_SETTINGS };

    if (section !== undefined) {
      if (typeof section !== "string" || !VALID_SECTIONS.has(section)) {
        return res.status(400).json({
          success: false,
          message: "Invalid settings section to reset.",
        });
      }
      setPayload = { [section]: DEFAULT_USER_SETTINGS[section] };
    }

    const updated = await UserSettings.findOneAndUpdate(
      { user: req.user._id },
      { $set: setPayload },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    ).lean();

    return res.status(200).json({
      success: true,
      message: section
        ? `${section} settings reset to defaults.`
        : "All settings reset to defaults.",
      settings: mergeWithDefaults(updated),
      supportedModels: SUPPORTED_MODELS,
    });
  } catch (error) {
    console.error("[Settings] Reset error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to reset settings.",
    });
  }
};
