// In development: falls back to local backend.
// In production (Netlify): configured via VITE_API_URL to https://lens-lm.onrender.com/api
const rawBaseUrl =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const BASE_URL = rawBaseUrl.trim().replace(/\/+$/, "");

const endpoints = {
  // Health
  health: `${BASE_URL}/health`,

  // Authentication
  login: `${BASE_URL}/auth/login`,
  register: `${BASE_URL}/auth/register`,
  getMe: `${BASE_URL}/auth/me`,
  updateProfile: `${BASE_URL}/auth/profile`,
  logout: `${BASE_URL}/auth/logout`,

  // Chats
  createChat: `${BASE_URL}/auth/chats`,
  getChats: `${BASE_URL}/auth/chats`,
  renameChat: (chatId) =>
    `${BASE_URL}/auth/chats/${encodeURIComponent(chatId)}/rename`,
  pinChat: (chatId) =>
    `${BASE_URL}/auth/chats/${encodeURIComponent(chatId)}/pin`,
  getChat: (chatId) => `${BASE_URL}/auth/chats/${encodeURIComponent(chatId)}`,
  deleteChat: (chatId) =>
    `${BASE_URL}/auth/chats/${encodeURIComponent(chatId)}`,

  sendMessage: (chatId) =>
    `${BASE_URL}/auth/chats/${encodeURIComponent(chatId)}/messages`,

  // Files
  uploadFiles: (chatId) =>
    `${BASE_URL}/auth/chats/${encodeURIComponent(chatId)}/files`,
  downloadFile: (chatId, fileId) =>
    `${BASE_URL}/auth/chats/${encodeURIComponent(chatId)}/files/${encodeURIComponent(fileId)}/download`,
  deleteFile: (chatId, fileId) =>
    `${BASE_URL}/auth/chats/${encodeURIComponent(chatId)}/files/${encodeURIComponent(fileId)}`,

  // Rules
  getRules: `${BASE_URL}/auth/rules`,
  saveRules: `${BASE_URL}/auth/rules`,
  deleteRules: `${BASE_URL}/auth/rules`,

  // Voice / Text-to-Speech (ElevenLabs)
  getVoices: `${BASE_URL}/auth/voices`,
  synthesizeSpeech: `${BASE_URL}/auth/tts`,
};

export default endpoints;
