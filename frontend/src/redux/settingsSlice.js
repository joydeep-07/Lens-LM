import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { loginSuccess, logoutSuccess } from "./authSlice";

const STORAGE_KEY = "lenslm_settings_v1";

export const DEFAULT_MODELS_FALLBACK = [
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

export const DEFAULT_SETTINGS = {
  general: {
    appearance: "dark",
    language: "en",
    fontSize: "medium",
    accentColor: "default",
    animations: true,
  },
  chat: {
    enterToSend: true,
    showTimestamps: false,
    autoScroll: true,
    markdownRendering: true,
    codeSyntaxHighlighting: true,
    defaultResponseLength: "medium",
    defaultResponseStyle: "balanced",
  },
  voice: {
    voiceOutput: true,
    selectedVoiceId: "JBFqnCBsd6RMkjVDRZzb",
    selectedBrowserVoice: "",
    speechSpeed: "normal",
    autoReadResponses: false,
    voiceInput: true,
  },
  ai: {
    defaultModel: "Lens Mini",
    creativity: 0.7,
    responseLength: "medium",
    contextAwareness: true,
    followSavedRules: true,
  },
  documents: {
    defaultDocumentView: "list",
    autoIndexDocuments: true,
    citationDisplay: true,
    sourcePreview: true,
    defaultSourcePanel: "open",
  },
  privacy: {
    saveChatHistory: true,
  },
};

const getInitialAppearance = () => {
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // Ignore storage issues
  }
  return "dark";
};

const mergeSettings = (raw) => {
  const merged = {};
  for (const section of Object.keys(DEFAULT_SETTINGS)) {
    merged[section] = {
      ...DEFAULT_SETTINGS[section],
      ...(raw && typeof raw[section] === "object" ? raw[section] : {}),
    };
  }
  return merged;
};

const loadCachedSettings = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return mergeSettings(JSON.parse(raw));
    }
  } catch {
    // Ignore storage issues
  }
  return {
    ...mergeSettings(null),
    general: {
      ...DEFAULT_SETTINGS.general,
      appearance: getInitialAppearance(),
    },
  };
};

const persistCachedSettings = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage issues
  }
};

const clearCachedSettings = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage issues
  }
};

// Monotonic counter to prevent stale PATCH responses from overwriting newer edits.
let latestMutationVersion = 0;

export const fetchSettings = createAsyncThunk(
  "settings/fetchSettings",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get(endpoints.getSettings);
      return {
        settings: mergeSettings(response.data?.settings),
        supportedModels: Array.isArray(response.data?.supportedModels)
          ? response.data.supportedModels
          : DEFAULT_MODELS_FALLBACK,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to load settings.",
      );
    }
  },
);

export const saveSettingsPatch = createAsyncThunk(
  "settings/saveSettingsPatch",
  async (patch, { getState, rejectWithValue }) => {
    const version = ++latestMutationVersion;
    const previousData = getState().settings.data;

    try {
      const response = await api.patch(endpoints.updateSettings, patch);
      return {
        version,
        settings: mergeSettings(response.data?.settings),
        supportedModels: Array.isArray(response.data?.supportedModels)
          ? response.data.supportedModels
          : null,
      };
    } catch (error) {
      return rejectWithValue({
        version,
        previousData,
        message:
          error.response?.data?.message ||
          error.message ||
          "Unable to save setting.",
      });
    }
  },
);

export const resetUserSettings = createAsyncThunk(
  "settings/resetUserSettings",
  async (section = undefined, { rejectWithValue }) => {
    const version = ++latestMutationVersion;
    try {
      const payload = section ? { section } : {};
      const response = await api.post(endpoints.resetSettings, payload);
      return {
        version,
        settings: mergeSettings(response.data?.settings),
        supportedModels: Array.isArray(response.data?.supportedModels)
          ? response.data.supportedModels
          : null,
      };
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message ||
          error.message ||
          "Unable to reset settings.",
      );
    }
  },
);

const initialState = {
  data: loadCachedSettings(),
  supportedModels: DEFAULT_MODELS_FALLBACK,
  initialized: false,
  loadedForUserId: null,
  loading: false,
  saving: false,
  error: null,
  lastSavedAt: null,
};

const settingsSlice = createSlice({
  name: "settings",
  initialState,
  reducers: {
    applyLocalSetting: (state, action) => {
      const { section, key, value } = action.payload || {};
      if (section && key && state.data[section]) {
        state.data[section][key] = value;
        persistCachedSettings(state.data);
      }
    },
    clearSettingsError: (state) => {
      state.error = null;
    },
    resetSettingsState: (state) => {
      latestMutationVersion += 1;
      state.data = {
        ...mergeSettings(null),
        general: {
          ...DEFAULT_SETTINGS.general,
          appearance: getInitialAppearance(),
        },
      };
      state.initialized = false;
      state.loadedForUserId = null;
      state.loading = false;
      state.saving = false;
      state.error = null;
      state.lastSavedAt = null;
      clearCachedSettings();
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSettings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchSettings.fulfilled, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.data = action.payload.settings;
        if (action.payload.supportedModels?.length) {
          state.supportedModels = action.payload.supportedModels;
        }
        persistCachedSettings(state.data);
      })
      .addCase(fetchSettings.rejected, (state, action) => {
        state.loading = false;
        state.initialized = true;
        state.error = action.payload || "Unable to load settings.";
      })
      .addCase(saveSettingsPatch.pending, (state, action) => {
        state.saving = true;
        state.error = null;
        // Optimistic update so UI feels instant
        const patch = action.meta.arg || {};
        for (const section of Object.keys(patch)) {
          if (state.data[section] && typeof patch[section] === "object") {
            state.data[section] = {
              ...state.data[section],
              ...patch[section],
            };
          }
        }
        persistCachedSettings(state.data);
      })
      .addCase(saveSettingsPatch.fulfilled, (state, action) => {
        state.saving = false;
        state.lastSavedAt = Date.now();
        // Only overwrite state if this response is the newest mutation
        if (action.payload.version === latestMutationVersion) {
          state.data = action.payload.settings;
          if (action.payload.supportedModels?.length) {
            state.supportedModels = action.payload.supportedModels;
          }
          persistCachedSettings(state.data);
        }
      })
      .addCase(saveSettingsPatch.rejected, (state, action) => {
        state.saving = false;
        const payload = action.payload || {};
        state.error = payload.message || "Unable to save setting.";
        // Roll back only if no newer mutation superseded this one
        if (
          payload.version === latestMutationVersion &&
          payload.previousData
        ) {
          state.data = payload.previousData;
          persistCachedSettings(state.data);
        }
      })
      .addCase(resetUserSettings.pending, (state) => {
        state.saving = true;
        state.error = null;
      })
      .addCase(resetUserSettings.fulfilled, (state, action) => {
        state.saving = false;
        state.lastSavedAt = Date.now();
        if (action.payload.version === latestMutationVersion) {
          state.data = action.payload.settings;
          if (action.payload.supportedModels?.length) {
            state.supportedModels = action.payload.supportedModels;
          }
          persistCachedSettings(state.data);
        }
      })
      .addCase(resetUserSettings.rejected, (state, action) => {
        state.saving = false;
        state.error = action.payload || "Unable to reset settings.";
      })
      .addCase(logoutSuccess, (state) => {
        latestMutationVersion += 1;
        state.initialized = false;
        state.loadedForUserId = null;
        state.loading = false;
        state.saving = false;
        state.error = null;
        state.data = {
          ...mergeSettings(null),
          general: {
            ...DEFAULT_SETTINGS.general,
            appearance: getInitialAppearance(),
          },
        };
        clearCachedSettings();
      })
      .addCase(loginSuccess, (state) => {
        // Trigger a fresh fetch for the newly logged-in account
        latestMutationVersion += 1;
        state.initialized = false;
        state.loadedForUserId = null;
      });
  },
});

export const { applyLocalSetting, clearSettingsError, resetSettingsState } =
  settingsSlice.actions;

export const selectSettings = (state) => state.settings.data;
export const selectSupportedModels = (state) => state.settings.supportedModels;

export default settingsSlice.reducer;
