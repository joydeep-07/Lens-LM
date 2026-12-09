import mongoose from "mongoose";

const ruleTabSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      default: "rules.md",
    },

    content: {
      type: String,
      default: "",
      maxlength: 20000,
    },
  },
  {
    _id: false,
  },
);

const userRuleSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    tabs: {
      type: [ruleTabSchema],
      default: [],
    },

    activeTabId: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: "throw",
  },
);

const UserRule = mongoose.model("UserRule", userRuleSchema);

export default UserRule;
