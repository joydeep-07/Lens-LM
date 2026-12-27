// config/models.js
// Single source of truth for AI models supported by the Groq backend.

export const SUPPORTED_MODELS = [
  {
    id: "Lens Mini",
    label: "Lens Mini",
    providerModel: "openai/gpt-oss-20b",
    description: "Fast answers for quick lookups and everyday tasks.",
  },
  {
    id: "Lens Pro",
    label: "Lens Pro",
    providerModel: "openai/gpt-oss-120b",
    description: "Balanced reasoning and document analysis depth.",
  },
  {
    id: "Lens Ultra",
    label: "Lens Ultra",
    providerModel: "openai/gpt-oss-120b",
    description: "Maximum detail for complex, multi-step analysis.",
  },
];

export const MODEL_PROVIDER_MAP = Object.fromEntries(
  SUPPORTED_MODELS.map((m) => [m.id, m.providerModel]),
);

export const SUPPORTED_MODEL_IDS = SUPPORTED_MODELS.map((m) => m.id);

export const DEFAULT_MODEL_ID = "Lens Mini";

export const resolveProviderModel = (modelId) =>
  MODEL_PROVIDER_MAP[modelId] || "openai/gpt-oss-120b";
