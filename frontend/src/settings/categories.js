import {
  User,
  Settings as SettingsIcon,
  MessageSquare,
  Volume2,
  Sparkles,
  FileText,
  Shield,
} from "lucide-react";

export const SETTINGS_CATEGORIES = [
  {
    id: "general",
    label: "General",
    description: "Appearance, language, font size, accent, and animations",
    icon: SettingsIcon,
    keywords: ["theme", "dark", "light", "system", "font", "accent", "color", "language", "animation", "motion"],
  },
  {
    id: "chat",
    label: "Chat",
    description: "Message input, rendering, timestamps, and response style",
    icon: MessageSquare,
    keywords: ["enter", "send", "timestamp", "scroll", "markdown", "code", "syntax", "length", "style"],
  },
  {
    id: "voice",
    label: "Voice",
    description: "Speech output, browser voices, speed, and voice input",
    icon: Volume2,
    keywords: ["speech", "audio", "mic", "microphone", "auto-read", "speed", "tts", "voice"],
  },
  {
    id: "ai",
    label: "AI Preferences",
    description: "Default model, creativity, context awareness, and rules",
    icon: Sparkles,
    keywords: ["model", "groq", "mini", "pro", "ultra", "temperature", "creativity", "context", "rules"],
  },
  {
    id: "documents",
    label: "Documents",
    description: "Document view, indexing, citations, and source panel",
    icon: FileText,
    keywords: ["files", "grid", "list", "index", "rag", "citation", "source", "panel", "preview"],
  },
  {
    id: "privacy",
    label: "Privacy & Data",
    description: "Chat history, exports, uploaded files, and account deletion",
    icon: Shield,
    keywords: ["history", "export", "download", "clear", "delete", "documents", "data", "account"],
  },
  {
    id: "account",
    label: "Account",
    description: "Profile info, picture, email, password, and sign out",
    icon: User,
    keywords: ["profile", "name", "username", "avatar", "picture", "email", "password", "logout", "sign out"],
  },
];
