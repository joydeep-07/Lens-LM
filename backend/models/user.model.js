import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    username: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 30,
      default: "",
    },

    avatar: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    avatarPublicId: {
      type: String,
      trim: true,
      maxlength: 300,
      default: "",
      select: false,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 254,
      index: true,
    },

    isEmailVerified: {
      type: Boolean,
      default: true,
    },

    passwordHash: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
    strict: "throw",
  },
);

userSchema.index({ email: 1 }, { unique: true });

const User = mongoose.model("User", userSchema);

export default User;
