import axios from "axios";
import {
  ELEVENLABS_VOICES,
  VOICE_MAP,
  DEFAULT_VOICE_ID,
} from "../config/voices.js";

const ELEVENLABS_BASE_URL = "https://api.elevenlabs.io/v1";
const DEFAULT_MODEL_ID = "eleven_multilingual_v2";
const MAX_TTS_CHARS = 5000;
const METADATA_CACHE_TTL_MS = 60 * 60 * 1000;

let cachedVoices = null;
let cachedVoicesAt = 0;

export const isElevenLabsConfigured = () =>
  Boolean(process.env.ELEVENLABS_API_KEY?.trim());

export const sanitizeTextForSpeech = (rawText) => {
  if (typeof rawText !== "string") return "";

  const cleaned = rawText
    // Replace fenced code blocks with a brief spoken cue
    .replace(/```[\s\S]*?```/g, " Code snippet omitted. ")
    // Replace inline code backticks with inner text
    .replace(/`([^`]+)`/g, "$1")
    // Replace markdown images with alt text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    // Replace markdown links with link text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    // Remove markdown headings, blockquotes, and horizontal rules
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^>\s?/gm, "")
    .replace(/^[-*_]{3,}\s*$/gm, "")
    // Remove table separator rows
    .replace(/^\|?[\s:-]+\|[\s|:-]*$/gm, "")
    // Convert table pipes to pauses
    .replace(/\|/g, ", ")
    // Remove bold/italic/strikethrough markers
    .replace(/(\*\*|__|\*|_|~~)/g, "")
    // Collapse whitespace
    .replace(/\r?\n+/g, ". ")
    .replace(/\s{2,}/g, " ")
    .replace(/(\.\s*){2,}/g, ". ")
    .trim();

  if (cleaned.length <= MAX_TTS_CHARS) {
    return cleaned;
  }

  return `${cleaned.slice(0, MAX_TTS_CHARS).trim()}...`;
};

const fetchAccountVoicesMap = async (apiKey) => {
  try {
    const response = await axios.get(`${ELEVENLABS_BASE_URL}/voices`, {
      headers: {
        "xi-api-key": apiKey,
      },
      timeout: 8000,
    });

    const list = Array.isArray(response.data?.voices)
      ? response.data.voices
      : [];

    return new Map(list.map((entry) => [entry.voice_id, entry]));
  } catch (err) {
    console.warn(
      "[ElevenLabs TTS] Unable to fetch voice list metadata:",
      err.response?.status || err.message,
    );
    return new Map();
  }
};

const fetchSharedVoice = async (voiceId, apiKey) => {
  try {
    const response = await axios.get(`${ELEVENLABS_BASE_URL}/shared-voices`, {
      headers: {
        "xi-api-key": apiKey,
      },
      params: {
        search: voiceId,
        page_size: 5,
      },
      timeout: 8000,
    });

    const list = Array.isArray(response.data?.voices)
      ? response.data.voices
      : [];

    return list.find((entry) => entry.voice_id === voiceId) || null;
  } catch {
    return null;
  }
};

export const getConfiguredVoices = async () => {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();

  if (!apiKey) {
    return ELEVENLABS_VOICES.map((voice) => ({
      ...voice,
      previewUrl: voice.previewUrl || null,
      category: null,
    }));
  }

  const now = Date.now();
  if (cachedVoices && now - cachedVoicesAt < METADATA_CACHE_TTL_MS) {
    return cachedVoices;
  }

  const accountVoices = await fetchAccountVoicesMap(apiKey);

  const enriched = await Promise.all(
    ELEVENLABS_VOICES.map(async (voice) => {
      let remote = accountVoices.get(voice.id);
      let isSharedFallback = false;

      if (!remote) {
        remote = await fetchSharedVoice(voice.id, apiKey);
        isSharedFallback = Boolean(remote);
      }

      if (!remote) {
        return {
          ...voice,
          previewUrl: voice.previewUrl || null,
          category: null,
        };
      }

      const labels = remote.labels || {};
      const remoteShortName = remote.name
        ?.split(/\s*[-–—]\s*/)[0]
        ?.trim();

      return {
        ...voice,
        name: voice.name || remoteShortName,
        country: voice.country,
        countryCode: voice.countryCode || "",
        language: voice.language || labels.language || remote.language || "",
        gender: labels.gender || remote.gender || voice.gender,
        accent: labels.accent || remote.accent || voice.accent,
        description: remote.description?.trim() || voice.description,
        previewUrl: remote.preview_url || voice.previewUrl || null,
        category: remote.category || (isSharedFallback ? "professional" : null),
      };
    }),
  );

  cachedVoices = enriched;
  cachedVoicesAt = now;
  return enriched;
};

export const synthesizeWithElevenLabs = async ({ text, voiceId }) => {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();

  if (!apiKey) {
    const error = new Error(
      "ElevenLabs API key is not configured on the server.",
    );
    error.statusCode = 503;
    throw error;
  }

  const resolvedVoiceId = voiceId || DEFAULT_VOICE_ID;
  const voice = VOICE_MAP.get(resolvedVoiceId);

  if (!voice) {
    const error = new Error("Selected voice is not supported.");
    error.statusCode = 400;
    throw error;
  }

  const cleanedText = sanitizeTextForSpeech(text);
  if (!cleanedText) {
    const error = new Error("No readable text provided for speech synthesis.");
    error.statusCode = 400;
    throw error;
  }

  const modelId = process.env.ELEVENLABS_MODEL_ID?.trim() || DEFAULT_MODEL_ID;

  try {
    const response = await axios.post(
      `${ELEVENLABS_BASE_URL}/text-to-speech/${encodeURIComponent(voice.id)}`,
      {
        text: cleanedText,
        model_id: modelId,
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      },
      {
        params: {
          output_format: "mp3_44100_128",
        },
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        responseType: "arraybuffer",
        timeout: 30000,
      },
    );

    return {
      audioBuffer: Buffer.from(response.data),
      contentType: response.headers["content-type"] || "audio/mpeg",
      voiceId: voice.id,
    };
  } catch (err) {
    const status = err.response?.status;
    let detailMessage = "";

    if (err.response?.data) {
      try {
        const textBody = Buffer.from(err.response.data).toString("utf8");
        const parsed = JSON.parse(textBody);
        detailMessage =
          parsed?.detail?.message ||
          (typeof parsed?.detail === "string" ? parsed.detail : "") ||
          parsed?.message ||
          "";
      } catch {
        // Ignore unparseable error payloads
      }
    }

    console.error(
      `[ElevenLabs TTS] Error (${status || "network"}):`,
      detailMessage || err.message,
    );

    const mappedError = new Error(
      status === 401 || status === 403
        ? "ElevenLabs authentication failed. Please check your API key."
        : status === 402
          ? detailMessage ||
            "Your ElevenLabs plan does not allow API synthesis for library voices. Upgrade your plan or use a premade voice."
          : status === 404
            ? "This voice was not found in your ElevenLabs account. Add it to your library and try again."
            : status === 429
              ? "ElevenLabs quota or rate limit exceeded. Please try again later."
              : "Unable to generate speech audio right now.",
    );
    mappedError.statusCode =
      status === 401 || status === 403
        ? 502
        : status === 402
          ? 402
          : status === 404
            ? 404
            : status === 429
              ? 429
              : 502;
    throw mappedError;
  }
};
