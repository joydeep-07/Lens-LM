import UserRule from "../models/user-rule.model.js";
import { validateAndNormalizeRulesPayload } from "../services/rules.service.js";

export const getRules = async (req, res) => {
  try {
    const userRule = await UserRule.findOne({ user: req.user._id })
      .select("tabs activeTabId updatedAt")
      .lean();

    if (!userRule) {
      return res.status(200).json({
        success: true,
        rules: null,
        tabs: [],
        activeTabId: null,
      });
    }

    return res.status(200).json({
      success: true,
      rules: {
        tabs: userRule.tabs,
        activeTabId: userRule.activeTabId,
        updatedAt: userRule.updatedAt,
      },
      tabs: userRule.tabs,
      activeTabId: userRule.activeTabId,
    });
  } catch (error) {
    console.error("Get rules error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your rules.",
    });
  }
};

export const upsertRules = async (req, res) => {
  try {
    const validation = validateAndNormalizeRulesPayload(req.body);

    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        message: validation.message,
      });
    }

    const { tabs, activeTabId } = validation.value;

    const updatedRule = await UserRule.findOneAndUpdate(
      { user: req.user._id },
      {
        $set: {
          tabs,
          activeTabId,
        },
      },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    )
      .select("tabs activeTabId updatedAt")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Rules saved successfully.",
      rules: {
        tabs: updatedRule.tabs,
        activeTabId: updatedRule.activeTabId,
        updatedAt: updatedRule.updatedAt,
      },
      tabs: updatedRule.tabs,
      activeTabId: updatedRule.activeTabId,
    });
  } catch (error) {
    console.error("Save rules error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to save your rules.",
    });
  }
};

export const deleteRules = async (req, res) => {
  try {
    await UserRule.deleteOne({ user: req.user._id });

    return res.status(200).json({
      success: true,
      message: "Rules cleared successfully.",
      rules: null,
      tabs: [],
      activeTabId: null,
    });
  } catch (error) {
    console.error("Delete rules error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Unable to delete your rules.",
    });
  }
};
