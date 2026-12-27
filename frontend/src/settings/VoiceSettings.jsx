import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  Loader2,
  Mic,
  Play,
  Square,
} from "lucide-react";
import { toast } from "sonner";
import CountryFlag from "../components/CountryFlag";
import SegmentedControl from "../components/SegmentedControl";
import ToggleSwitch from "../components/ToggleSwitch";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import useUserSettings from "../hooks/useUserSettings";
import {
  DEFAULT_VOICE_ID,
  ELEVENLABS_VOICES,
  VOICE_BY_ID,
  VOICE_STORAGE_KEY,
} from "../constants/voices";
import { playVoiceAudio, stopActiveAudio } from "../utils/audioPlayer";
import {
  getSpeechSpeedRate,
  isBrowserSpeechRecognitionSupported,
  stopBrowserSpeech,
} from "../utils/browserSpeech";
import {
  SettingsGroup,
  SettingsNote,
  SettingsRow,
  SettingsSectionLayout,
} from "./components/SettingsPrimitives";

const SPEED_OPTIONS = [
  { value: "slow", label: "Slow" },
  { value: "normal", label: "Normal" },
  { value: "fast", label: "Fast" },
];

const COUNTRY_ORDER = ["United States", "United Kingdom"];

const getShortVoiceName = (name) =>
  String(name || "")
    .split(/\s*[-–—]\s*/)[0]
    .trim();

const getVoiceMeta = (voice) => {
  const local = VOICE_BY_ID.get(voice?.id);
  return {
    id: voice?.id,
    name: local?.name || getShortVoiceName(voice?.name),
    country: local?.country || voice?.country || "Other",
    countryCode: local?.countryCode ?? voice?.countryCode ?? "",
    language: local?.language || voice?.language || "English",
    accent: local?.accent || voice?.accent || "",
    gender: local?.gender || voice?.gender || "",
    description: local?.description || voice?.description || "",
    sampleText:
      voice?.sampleText ||
      local?.sampleText ||
      `Hello! I am ${local?.name || getShortVoiceName(voice?.name)}. I am ready to read your responses clearly.`,
    previewUrl: voice?.previewUrl || local?.previewUrl || null,
  };
};

const groupVoicesByCountry = (voices) => {
  const map = new Map();
  for (const voice of voices) {
    const meta = getVoiceMeta(voice);
    if (!map.has(meta.country)) {
      map.set(meta.country, {
        country: meta.country,
        countryCode: meta.countryCode,
        voices: [],
      });
    }
    map.get(meta.country).voices.push(meta);
  }

  return Array.from(map.values())
    .sort((a, b) => {
      const idxA = COUNTRY_ORDER.indexOf(a.country);
      const idxB = COUNTRY_ORDER.indexOf(b.country);
      const orderA = idxA === -1 ? COUNTRY_ORDER.length : idxA;
      const orderB = idxB === -1 ? COUNTRY_ORDER.length : idxB;
      if (orderA !== orderB) return orderA - orderB;
      return a.country.localeCompare(b.country);
    })
    .map((group) => ({
      ...group,
      voices: group.voices.sort((a, b) => a.name.localeCompare(b.name)),
    }));
};

const VoiceSettings = () => {
  const { settings, saving, updateSetting, resetSection } = useUserSettings();
  const voicePrefs = settings.voice;
  const recognitionSupported = isBrowserSpeechRecognitionSupported();

  const [voices, setVoices] = useState(ELEVENLABS_VOICES);
  const [isConfigured, setIsConfigured] = useState(true);
  const [loadingVoices, setLoadingVoices] = useState(true);
  const [playbackStatus, setPlaybackStatus] = useState("idle"); // "idle" | "loading" | "playing"
  const [playingVoiceId, setPlayingVoiceId] = useState(null);

  const selectedVoiceId = voicePrefs.selectedVoiceId || DEFAULT_VOICE_ID;
  const playbackRate = getSpeechSpeedRate(voicePrefs.speechSpeed);

  useEffect(() => {
    let cancelled = false;

    api
      .get(endpoints.getVoices)
      .then((response) => {
        if (cancelled) return;
        if (
          Array.isArray(response.data?.voices) &&
          response.data.voices.length > 0
        ) {
          setVoices(response.data.voices);
        }
        if (typeof response.data?.configured === "boolean") {
          setIsConfigured(response.data.configured);
        }
      })
      .catch(() => {
        // Keep bundled ElevenLabs fallback voices if endpoint is unavailable
      })
      .finally(() => {
        if (!cancelled) setLoadingVoices(false);
      });

    return () => {
      cancelled = true;
      stopActiveAudio();
    };
  }, []);

  const groupedVoices = useMemo(() => groupVoicesByCountry(voices), [voices]);

  const stopPreview = useCallback(() => {
    stopActiveAudio();
    setPlaybackStatus("idle");
    setPlayingVoiceId(null);
  }, []);

  const playPreview = useCallback(
    async (voiceMeta) => {
      if (!voiceMeta) return;

      if (playingVoiceId === voiceMeta.id && playbackStatus !== "idle") {
        stopPreview();
        return;
      }

      if (voicePrefs.voiceOutput === false) {
        toast.info("Enable Voice output to preview voices.");
        return;
      }

      stopBrowserSpeech();
      setPlaybackStatus("loading");
      setPlayingVoiceId(voiceMeta.id);

      const handleReset = () => {
        setPlaybackStatus("idle");
        setPlayingVoiceId(null);
      };

      try {
        await playVoiceAudio({
          text: voiceMeta.sampleText,
          voiceId: voiceMeta.id,
          previewUrl: voiceMeta.previewUrl,
          playbackRate,
          onStart: () => {
            setPlaybackStatus("playing");
            setPlayingVoiceId(voiceMeta.id);
          },
          onEnd: handleReset,
          onStop: handleReset,
        });
      } catch (error) {
        // Fall back to backend TTS synthesis if direct previewUrl fails
        if (voiceMeta.previewUrl) {
          try {
            await playVoiceAudio({
              text: voiceMeta.sampleText,
              voiceId: voiceMeta.id,
              previewUrl: null,
              playbackRate,
              onStart: () => {
                setPlaybackStatus("playing");
                setPlayingVoiceId(voiceMeta.id);
              },
              onEnd: handleReset,
              onStop: handleReset,
            });
            return;
          } catch (fallbackError) {
            handleReset();
            toast.error(
              fallbackError.message || "Unable to play voice preview.",
            );
            return;
          }
        }

        handleReset();
        toast.error(error.message || "Unable to play voice preview.");
      }
    },
    [playbackStatus, playingVoiceId, playbackRate, stopPreview, voicePrefs.voiceOutput],
  );

  const handleSelectVoice = (voiceMeta) => {
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, voiceMeta.id);
    } catch {
      // Ignore storage access errors
    }
    updateSetting("voice", "selectedVoiceId", voiceMeta.id);
    playPreview(voiceMeta);
  };

  return (
    <SettingsSectionLayout
      title="Voice"
      description="Choose your ElevenLabs voice, speech playback speed, auto-read, and voice input preferences."
      saving={saving}
      onReset={() => {
        stopPreview();
        try {
          localStorage.setItem(VOICE_STORAGE_KEY, DEFAULT_VOICE_ID);
        } catch {
          // Ignore storage issues
        }
        resetSection("voice");
      }}
    >
      {!isConfigured && (
        <div className="flex items-start gap-2.5 rounded-xl border border-[var(--google-red)]/30 bg-[var(--google-red)]/10 px-3.5 py-2.5 text-[11px] text-[var(--google-red)]">
          <AlertCircle size={15} className="mt-0.5 shrink-0" />
          <span>
            Add <code className="font-mono">ELEVENLABS_API_KEY</code> to your
            backend environment variables to synthesize live replies with
            ElevenLabs. Voice samples can still be previewed.
          </span>
        </div>
      )}

      <SettingsGroup title="Speech Output">
        <SettingsRow
          title="Voice output"
          description="Allow Lens LM to read responses aloud using your selected voice."
          control={
            <ToggleSwitch
              checked={voicePrefs.voiceOutput !== false}
              onChange={(val) => {
                if (!val) {
                  stopPreview();
                  stopBrowserSpeech();
                }
                updateSetting("voice", "voiceOutput", val);
              }}
            />
          }
        />

        <SettingsRow
          title="Speech speed"
          description="Controls playback speed for ElevenLabs and browser speech output."
          stackOnMobile
          control={
            <SegmentedControl
              options={SPEED_OPTIONS.map((o) => o.label)}
              value={
                SPEED_OPTIONS.find((o) => o.value === voicePrefs.speechSpeed)
                  ?.label || "Normal"
              }
              onChange={(label) => {
                const found = SPEED_OPTIONS.find((o) => o.label === label);
                if (found) {
                  updateSetting("voice", "speechSpeed", found.value);
                }
              }}
            />
          }
        />

        <SettingsRow
          title="Auto-read AI responses"
          description="Automatically read new AI replies aloud once generated when voice output is enabled."
          control={
            <ToggleSwitch
              checked={Boolean(voicePrefs.autoReadResponses)}
              onChange={(val) =>
                updateSetting("voice", "autoReadResponses", val)
              }
            />
          }
        />
      </SettingsGroup>

      {/* ElevenLabs Voices */}
      <SettingsGroup
        title="ElevenLabs Voices"
        description={
          loadingVoices
            ? "Loading voices from ElevenLabs..."
            : `${voices.length} ElevenLabs voice${voices.length === 1 ? "" : "s"} available.`
        }
      >
        <div className="space-y-5 pt-2">
          {groupedVoices.map((group) => (
            <div key={group.country} className="space-y-2">
              <div className="flex items-center justify-between px-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <CountryFlag
                    code={group.countryCode}
                    className="h-2.5 w-3.5"
                    label={group.country}
                  />
                  <span>{group.country}</span>
                </span>
                <span>{group.voices.length}</span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {group.voices.map((voiceMeta) => {
                  const isSelected = selectedVoiceId === voiceMeta.id;
                  const isThisLoading =
                    playingVoiceId === voiceMeta.id &&
                    playbackStatus === "loading";
                  const isThisPlaying =
                    playingVoiceId === voiceMeta.id &&
                    playbackStatus === "playing";
                  const subtitle = [
                    voiceMeta.accent || voiceMeta.language,
                    voiceMeta.gender,
                  ]
                    .filter(Boolean)
                    .join(" · ");

                  return (
                    <div
                      key={voiceMeta.id}
                      onClick={() => handleSelectVoice(voiceMeta)}
                      role="radio"
                      aria-checked={isSelected}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleSelectVoice(voiceMeta);
                        }
                      }}
                      className={`flex cursor-pointer items-start justify-between gap-2.5 rounded-xl border p-3 transition-colors ${
                        isSelected
                          ? "border-[var(--border-strong)] bg-[var(--chat-accent-soft)]"
                          : "border-[var(--border-subtle)] bg-[var(--bg-main)] hover:bg-[var(--bg-hover)]"
                      }`}
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-2.5">
                        <span
                          className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                            isSelected
                              ? "bg-[var(--chat-accent)] text-white"
                              : "bg-[var(--bg-secondary)] text-[var(--icon-muted)]"
                          }`}
                        >
                          {isSelected ? (
                            <Check size={13} strokeWidth={2.5} />
                          ) : (
                            <Mic size={13} />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                              {voiceMeta.name}
                            </span>
                          </div>
                          {subtitle && (
                            <p className="text-[10.5px] font-medium text-[var(--text-muted)]">
                              {subtitle}
                            </p>
                          )}
                          {voiceMeta.description && (
                            <p className="mt-1 line-clamp-2 text-[10.5px] leading-relaxed text-[var(--text-secondary)]">
                              {voiceMeta.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={voicePrefs.voiceOutput === false}
                        onClick={(e) => {
                          e.stopPropagation();
                          playPreview(voiceMeta);
                        }}
                        title={
                          isThisPlaying
                            ? `Stop ${voiceMeta.name} preview`
                            : `Preview ${voiceMeta.name}`
                        }
                        aria-label={
                          isThisPlaying
                            ? `Stop ${voiceMeta.name} preview`
                            : `Preview ${voiceMeta.name}`
                        }
                        className={`flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                          isThisPlaying || isThisLoading
                            ? "border-[var(--border-strong)] bg-[var(--chat-accent)] text-white"
                            : "border-[var(--border-subtle)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
                        }`}
                      >
                        {isThisLoading ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : isThisPlaying ? (
                          <Square size={10} fill="currentColor" />
                        ) : (
                          <Play size={11} fill="currentColor" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </SettingsGroup>

      <SettingsGroup title="Speech Input">
        <SettingsRow
          title="Voice input"
          description={
            recognitionSupported
              ? "Enable microphone dictation and hands-free voice conversation in chat."
              : "Speech Recognition is not supported in this browser (try Chrome or Edge)."
          }
          control={
            <ToggleSwitch
              checked={voicePrefs.voiceInput !== false}
              onChange={(val) => updateSetting("voice", "voiceInput", val)}
            />
          }
        />
      </SettingsGroup>

      <SettingsNote>
        Your selected ElevenLabs voice stays synced across desktop, mobile, and
        the sidebar Voice Settings panel. Speech speed applies to both
        ElevenLabs playback and browser hands-free voice conversations.
      </SettingsNote>
    </SettingsSectionLayout>
  );
};

export default VoiceSettings;
