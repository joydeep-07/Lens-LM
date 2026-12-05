import crypto from "crypto";
import { promisify } from "util";
import jwt from "jsonwebtoken";

import User from "../models/user.model.js";
import { maskEmail } from "../services/email.service.js";

// ======================================================
// CONFIGURATION
// ======================================================

const scryptAsync = promisify(crypto.scrypt);
const PASSWORD_MIN_LENGTH = 8;
const PASSWORD_MAX_LENGTH = 128;
const isProduction = process.env.NODE_ENV === "production";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ======================================================
// AUTHENTICATION HELPERS
// ======================================================

const normalizeEmail = (email) =>
  String(email || "")
    .trim()
    .toLowerCase();

const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scryptAsync(password, salt, 64);
  return `${salt}:${derivedKey.toString("hex")}`;
};

const verifyPassword = async (password, storedHash) => {
  if (!storedHash || typeof storedHash !== "string") {
    return false;
  }

  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) {
    return false;
  }

  const derivedKey = await scryptAsync(password, salt, 64);
  const expectedBuffer = Buffer.from(expectedHex, "hex");

  return (
    derivedKey.length === expectedBuffer.length &&
    crypto.timingSafeEqual(derivedKey, expectedBuffer)
  );
};

const createToken = (user) =>
  jwt.sign(
    {
      sub: user._id.toString(),
    },
    process.env.JWT_SECRET,
    {
      algorithm: "HS256",
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
      issuer: "ai-chatbot-api",
      audience: "ai-chatbot-client",
    },
  );

// In production, when frontend is on Netlify and backend is on Render (cross-site),
// cookies require SameSite=None and Secure=true. In local development, SameSite=Lax.
const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: isProduction,
  sameSite: isProduction ? "none" : "lax",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};

const clearAuthCookie = (res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  });
};

const formatAuthUser = (user) => ({
  id: user._id,
  email: user.email,
  name: user.name,
  username: user.username,
  isEmailVerified: user.isEmailVerified,
});

// ======================================================
// 1. REGISTER USER
// POST /api/auth/register
// ======================================================

export const register = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;
    const { name, username } = req.body || {};

    if (!email || email.length > 254 || !emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address.",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < PASSWORD_MIN_LENGTH ||
      password.length > PASSWORD_MAX_LENGTH
    ) {
      return res.status(400).json({
        success: false,
        message: `Password must be between ${PASSWORD_MIN_LENGTH} and ${PASSWORD_MAX_LENGTH} characters.`,
      });
    }

    if (name !== undefined && (typeof name !== "string" || name.length > 100)) {
      return res.status(400).json({
        success: false,
        message: "Name must be 100 characters or fewer.",
      });
    }

    if (
      username !== undefined &&
      (typeof username !== "string" ||
        username.length > 30 ||
        !/^[a-zA-Z0-9_.-]*$/.test(username.trim()))
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Username must be 30 characters or fewer and contain only letters, numbers, underscores, dashes, or dots.",
      });
    }

    const maskedEmail = maskEmail(email);
    const existingUser = await User.findOne({ email }).lean();

    if (existingUser) {
      console.warn(`[Auth] Registration attempted for existing email: ${maskedEmail}`);
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please sign in instead.",
      });
    }

    const emailPrefix = email.split("@")[0] || "";
    const passwordHash = await hashPassword(password);

    const user = new User({
      email,
      name: typeof name === "string" && name.trim() ? name.trim() : emailPrefix,
      username:
        typeof username === "string" && username.trim()
          ? username.trim().toLowerCase()
          : emailPrefix
              .toLowerCase()
              .replace(/[^a-z0-9_.-]/g, "")
              .slice(0, 30),
      passwordHash,
      isEmailVerified: true,
    });

    await user.save();

    const token = createToken(user);
    res.cookie("token", token, COOKIE_OPTIONS);

    console.log(`[Auth] User registered successfully: ${maskedEmail}`);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      token,
      user: formatAuthUser(user),
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists. Please sign in instead.",
      });
    }

    console.error("[Auth] Register error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to create your account. Please try again.",
    });
  }
};

// ======================================================
// 2. LOGIN USER
// POST /api/auth/login
// ======================================================

export const login = async (req, res) => {
  try {
    const email = normalizeEmail(req.body?.email);
    const password = req.body?.password;

    if (
      !email ||
      email.length > 254 ||
      !emailRegex.test(email) ||
      typeof password !== "string" ||
      password.length === 0 ||
      password.length > PASSWORD_MAX_LENGTH
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid email address and password.",
      });
    }

    const maskedEmail = maskEmail(email);
    const user = await User.findOne({ email }).select("+passwordHash");

    if (!user || !user.passwordHash) {
      console.warn(`[Auth] Failed login attempt for ${maskedEmail}`);
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const isPasswordValid = await verifyPassword(password, user.passwordHash);

    if (!isPasswordValid) {
      console.warn(`[Auth] Invalid password attempt for ${maskedEmail}`);
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isEmailVerified) {
      user.isEmailVerified = true;
      await user.save();
    }

    const token = createToken(user);
    res.cookie("token", token, COOKIE_OPTIONS);

    console.log(`[Auth] User authenticated successfully: ${maskedEmail}`);

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: formatAuthUser(user),
    });
  } catch (error) {
    console.error("[Auth] Login error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to log in. Please try again.",
    });
  }
};

// ======================================================
// 3. GET CURRENT USER
// GET /api/auth/me
// ======================================================

export const getMe = async (req, res) => {
  return res.status(200).json({
    success: true,
    user: req.user,
  });
};

// ======================================================
// 4. UPDATE USER PROFILE
// PATCH /api/auth/profile
// ======================================================

export const updateProfile = async (req, res) => {
  try {
    const allowedFields = ["name", "username"];
    const submittedFields = Object.keys(req.body || {});

    if (
      submittedFields.length === 0 ||
      submittedFields.some((field) => !allowedFields.includes(field))
    ) {
      return res.status(400).json({
        success: false,
        message: "Only name and username can be updated.",
      });
    }

    const updates = {};

    if (Object.hasOwn(req.body, "name")) {
      if (typeof req.body.name !== "string" || req.body.name.length > 100) {
        return res.status(400).json({
          success: false,
          message: "Invalid name.",
        });
      }

      updates.name = req.body.name.trim();
    }

    if (Object.hasOwn(req.body, "username")) {
      if (
        typeof req.body.username !== "string" ||
        req.body.username.length > 30 ||
        !/^[a-zA-Z0-9_.-]*$/.test(req.body.username.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid username.",
        });
      }

      updates.username = req.body.username.trim().toLowerCase();
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      {
        new: true,
        runValidators: true,
      },
    ).select("_id email name username isEmailVerified");

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Update profile error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Unable to update the profile.",
    });
  }
};

// ======================================================
// 5. LOGOUT
// POST /api/auth/logout
// ======================================================

export const logout = (req, res) => {
  clearAuthCookie(res);

  return res.status(200).json({
    success: true,
    message: "Logged out successfully.",
  });
};
