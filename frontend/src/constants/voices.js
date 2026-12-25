export const VOICE_STORAGE_KEY = "lenslm_selected_voice_id";
export const DEFAULT_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb";

export const ELEVENLABS_VOICES = [
  // =============================================
  // UNITED STATES (US) — Female, Male
  // =============================================
  {
    id: "XrExE9yKIg1WjnnlVkGX",
    name: "Matilda",
    country: "United States",
    countryCode: "US",
    language: "English",
    gender: "Female",
    accent: "American",
    description:
      "Knowledgeable, professional American female voice with a warm, pleasing alto pitch.",
    sampleText:
      "Hello! I am Matilda. I will read your responses clearly and professionally.",
    previewUrl:
      "https://storage.googleapis.com/eleven-public-prod/premade/voices/XrExE9yKIg1WjnnlVkGX/b930e18d-6b4d-466e-bab2-0ae97c6d8535.mp3",
  },
  {
    id: "pqHfZKP75CvOlQylNhV4",
    name: "Bill",
    country: "United States",
    countryCode: "US",
    language: "English",
    gender: "Male",
    accent: "American",
    description:
      "Wise, mature, friendly, and comforting American male narrator voice.",
    sampleText:
      "Hello! I am Bill. It is a pleasure to read your answers aloud for you.",
    previewUrl:
      "https://storage.googleapis.com/eleven-public-prod/premade/voices/pqHfZKP75CvOlQylNhV4/d782b3ff-84ba-4029-848c-acf01285524d.mp3",
  },
  {
    id: "nPczCjzI2devNBz1zQrb",
    name: "Brian",
    country: "United States",
    countryCode: "US",
    language: "English",
    gender: "Male",
    accent: "American",
    description:
      "Deep, resonant, and comforting middle-aged American male voice.",
    sampleText:
      "Hello! I am Brian. I am ready to narrate your responses clearly and smoothly.",
    previewUrl:
      "https://api.us.elevenlabs.io/v1/voices/nPczCjzI2devNBz1zQrb/previews/audio?payload=eyJ2b2ljZV9zb3VyY2UiOiJwcmVtYWRlIiwiZmlsZW5hbWUiOiIyZGQzZTcyYy00ZmQzLTQyZjEtOTNlYS1hYmM1ZDRlNWFhMWQubXAzIiwidGltZXN0YW1wIjoxNzk4MTcxMjAwMDAwMDAwfQ%3D%3D",
  },
  {
    id: "cjVigY5qzO86Huf0OWal",
    name: "Eric",
    country: "United States",
    countryCode: "US",
    language: "English",
    gender: "Male",
    accent: "American",
    description:
      "Smooth, trustworthy middle-aged American male voice that is easy to understand.",
    sampleText:
      "Hello! I am Eric. I am ready to read your responses in a smooth, clear voice.",
    previewUrl:
      "https://storage.googleapis.com/eleven-public-prod/premade/voices/cjVigY5qzO86Huf0OWal/d098fda0-6456-4030-b3d8-63aa048c9070.mp3",
  },

  // =============================================
  // UNITED KINGDOM (GB) — Male
  // =============================================
  {
    id: "onwK4e9ZLuTAKqWW03F9",
    name: "Daniel",
    country: "United Kingdom",
    countryCode: "GB",
    language: "English",
    gender: "Male",
    accent: "British",
    description:
      "Steady, strong British male broadcaster voice with crisp, clear delivery.",
    sampleText:
      "Hello! I am Daniel. I am ready to read your responses with steady, clear delivery.",
    previewUrl:
      "https://api.us.elevenlabs.io/v1/voices/onwK4e9ZLuTAKqWW03F9/previews/audio?payload=eyJ2b2ljZV9zb3VyY2UiOiJwcmVtYWRlIiwiZmlsZW5hbWUiOiI3ZWVlMDIzNi0xYTcyLTRiODYtYjMwMy01ZGNhZGMwMDdiYTkubXAzIiwidGltZXN0YW1wIjoxNzk4MTcxMjAwMDAwMDAwfQ%3D%3D",
  },
  {
    id: "JBFqnCBsd6RMkjVDRZzb",
    name: "George",
    country: "United Kingdom",
    countryCode: "GB",
    language: "English",
    gender: "Male",
    accent: "British",
    description:
      "Warm, resonant British male storyteller voice.",
    sampleText:
      "Hello! I am George. It is a pleasure to read your answers aloud for you.",
    previewUrl:
      "https://api.us.elevenlabs.io/v1/voices/JBFqnCBsd6RMkjVDRZzb/previews/audio?payload=eyJ2b2ljZV9zb3VyY2UiOiJwcmVtYWRlIiwiZmlsZW5hbWUiOiJlNjIwNmQxYS0wNzIxLTQ3ODctYWFmYi0wNmE2ZTcwNWNhYzUubXAzIiwidGltZXN0YW1wIjoxNzk4MTcxMjAwMDAwMDAwfQ%3D%3D",
  },
];

export const VOICE_BY_ID = new Map(
  ELEVENLABS_VOICES.map((voice) => [voice.id, voice]),
);

export const getInitialVoiceId = () => {
  try {
    const saved = localStorage.getItem(VOICE_STORAGE_KEY);
    if (saved && ELEVENLABS_VOICES.some((voice) => voice.id === saved)) {
      return saved;
    }
  } catch {
    // Ignore storage access errors
  }
  return DEFAULT_VOICE_ID;
};
