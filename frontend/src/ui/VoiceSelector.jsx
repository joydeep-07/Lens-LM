"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Check, Loader2, Mic, Play, Speaker, Square } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import Strands from "../components/Strands";
import LazyImage from "../components/LazyImage";
import CountryFlag from "../components/CountryFlag";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { saveSettingsPatch } from "../redux/settingsSlice";
import { getSpeechSpeedRate } from "../utils/browserSpeech";
import {
  ELEVENLABS_VOICES,
  VOICE_BY_ID,
  VOICE_STORAGE_KEY,
} from "../constants/voices";
import { playVoiceAudio, stopActiveAudio } from "../utils/audioPlayer";

const getShortVoiceName = (name) =>
  String(name || "")
    .split(/\s*[-–—]\s*/)[0]
    .trim();

const LANGUAGE_LABELS = {
  hi: "Hindi",
  en: "English",
  bn: "Bengali",
  ar: "Arabic",
};

const COUNTRY_ORDER = ["United States", "United Kingdom"];

const getVoiceDisplayMeta = (voice) => {
  const local = VOICE_BY_ID.get(voice?.id);
  const rawLang = local?.language || voice?.language || "";
  const languageLabel =
    LANGUAGE_LABELS[String(rawLang).toLowerCase()] || rawLang;

  return {
    name: local?.name || getShortVoiceName(voice?.name),
    country: local?.country || voice?.country || "Other",
    countryCode: local?.countryCode ?? voice?.countryCode ?? "",
    languageLabel,
    accent: local?.accent || voice?.accent || "",
    gender: local?.gender || voice?.gender || "",
    description: local?.description || voice?.description || "",
  };
};

const groupVoicesByCountry = (voices) => {
  const groupsMap = new Map();

  for (const voice of voices) {
    const meta = getVoiceDisplayMeta(voice);
    const key = meta.country;
    if (!groupsMap.has(key)) {
      groupsMap.set(key, {
        country: key,
        countryCode: meta.countryCode,
        voices: [],
      });
    }
    groupsMap.get(key).voices.push({ voice, meta });
  }

  return Array.from(groupsMap.values())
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
      voices: group.voices.sort((a, b) => {
        const langCmp = a.meta.languageLabel.localeCompare(b.meta.languageLabel);
        if (langCmp !== 0) return langCmp;
        const genderCmp = a.meta.gender.localeCompare(b.meta.gender);
        if (genderCmp !== 0) return genderCmp;
        return a.meta.name.localeCompare(b.meta.name);
      }),
    }));
};

const VoiceSelector = ({ selectedVoiceId, setSelectedVoiceId }) => {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const speechSpeed = useSelector(
    (state) => state.settings?.data?.voice?.speechSpeed || "normal",
  );
  const playbackRate = getSpeechSpeedRate(speechSpeed);
  const [voices, setVoices] = useState(ELEVENLABS_VOICES);
  const [isConfigured, setIsConfigured] = useState(true);
  const [status, setStatus] = useState("idle"); // "idle" | "loading" | "playing"
  const [playingVoiceId, setPlayingVoiceId] = useState(null);

  useEffect(() => {
    let isMounted = true;

    const loadVoices = async () => {
      try {
        const response = await api.get(endpoints.getVoices);
        if (!isMounted) return;

        if (Array.isArray(response.data?.voices) && response.data.voices.length > 0) {
          setVoices(response.data.voices);
        }
        if (typeof response.data?.configured === "boolean") {
          setIsConfigured(response.data.configured);
        }
      } catch {
        // Keep bundled fallback voice definitions if endpoint is unavailable
      }
    };

    loadVoices();

    return () => {
      isMounted = false;
      stopActiveAudio();
    };
  }, []);

  useEffect(() => {
    if (!selectedVoiceId && voices.length > 0) {
      setSelectedVoiceId(voices[0].id);
    }
  }, [selectedVoiceId, setSelectedVoiceId, voices]);

  const stopPreview = useCallback(() => {
    stopActiveAudio();
    setStatus("idle");
    setPlayingVoiceId(null);
  }, []);

  const speakDemo = useCallback(
    async (voice) => {
      if (!voice) return;

      if (playingVoiceId === voice.id && status !== "idle") {
        stopPreview();
        return;
      }

      const sampleText =
        voice.sampleText ||
        `Hello! I am ${getShortVoiceName(voice.name)}. It is a pleasure to meet you, and I am here to help whenever you need me!`;

      setStatus("loading");
      setPlayingVoiceId(voice.id);

      const handleReset = () => {
        setStatus("idle");
        setPlayingVoiceId(null);
      };

      try {
        await playVoiceAudio({
          text: sampleText,
          voiceId: voice.id,
          previewUrl: voice.previewUrl || null,
          playbackRate,
          onStart: () => {
            setStatus("playing");
            setPlayingVoiceId(voice.id);
          },
          onEnd: handleReset,
          onStop: handleReset,
        });
      } catch (error) {
        // If a remote previewUrl failed, fall back to backend synthesis
        if (voice.previewUrl) {
          try {
            await playVoiceAudio({
              text: sampleText,
              voiceId: voice.id,
              previewUrl: null,
              playbackRate,
              onStart: () => {
                setStatus("playing");
                setPlayingVoiceId(voice.id);
              },
              onEnd: handleReset,
              onStop: handleReset,
            });
            return;
          } catch (fallbackError) {
            handleReset();
            toast.error(
              fallbackError.message || "Unable to play voice sample.",
            );
            return;
          }
        }

        handleReset();
        toast.error(error.message || "Unable to play voice sample.");
      }
    },
    [playingVoiceId, status, stopPreview, playbackRate],
  );

  const handleVoiceSelect = (voice) => {
    setSelectedVoiceId(voice.id);
    try {
      localStorage.setItem(VOICE_STORAGE_KEY, voice.id);
    } catch {
      // Ignore storage access errors
    }
    if (isAuthenticated) {
      dispatch(saveSettingsPatch({ voice: { selectedVoiceId: voice.id } }));
    }
    speakDemo(voice);
  };

  const selectedVoiceObj =
    voices.find((v) => v.id === selectedVoiceId) || voices[0];

  const isSelectedActive =
    selectedVoiceObj &&
    playingVoiceId === selectedVoiceObj.id &&
    status !== "idle";

  const statusLabel =
    status === "loading"
      ? "Generating..."
      : status === "playing"
        ? "Speaking..."
        : "Ready";

  const groupedVoices = useMemo(() => groupVoicesByCountry(voices), [voices]);

  const selectedVoiceMeta = selectedVoiceObj
    ? getVoiceDisplayMeta(selectedVoiceObj)
    : null;

  const metaParts = selectedVoiceObj
    ? [
        selectedVoiceMeta?.country,
        selectedVoiceMeta?.gender,
        selectedVoiceObj.id,
      ].filter(Boolean)
    : [];

  return (
    <div
      style={{ boxShadow: "var(--shadow-popover)" }}
      className="flex h-auto w-full flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] md:h-[min(37.5rem,calc(100dvh-1.75rem))] md:flex-row md:rounded-2xl md:sm:h-[min(37.5rem,calc(100dvh-3rem))]"
    >
      {/* Left Sidebar: Voice List Navigation */}
      <div className="z-10 flex max-h-[65dvh] min-h-0 w-full shrink-0 flex-col border-b-0 bg-[var(--bg-secondary)]/55 select-none md:max-h-none md:w-64 md:border-r md:border-[var(--border-subtle)]">
        <div className="border-b border-[var(--border-subtle)] px-4 pt-3.5 pb-2.5">
          <div className="font-heading text-[18px] font-light tracking-tight text-[var(--text-primary)]">
            Lens Voices
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3 md:px-2 md:py-2 space-y-3 text-xs font-medium">
          {groupedVoices.map((group) => (
            <div key={group.country} className="space-y-1">
              <div className="flex items-center justify-between px-2 pt-1 pb-0.5 text-[10px] uppercase tracking-wider text-[var(--text-secondary)]/80 font-semibold">
                <span className="inline-flex items-center gap-1.5 min-w-0 truncate">
                  <CountryFlag
                    code={group.countryCode}
                    className="w-3.5 h-2.5"
                    label={group.country}
                  />
                  <span className="truncate">{group.country}</span>
                </span>
                <span className="opacity-70">{group.voices.length}</span>
              </div>

              <div className="grid grid-cols-2 gap-2 md:flex md:flex-col md:gap-0 md:space-y-0.5">
                {group.voices.map(({ voice, meta: display }) => {
                  const isSelected = selectedVoiceId === voice.id;
                  const isThisPlaying =
                    playingVoiceId === voice.id && status === "playing";
                  const isThisLoading =
                    playingVoiceId === voice.id && status === "loading";
                  const subLabel = [display.languageLabel, display.gender]
                    .filter(Boolean)
                    .join(" \u2022 ");

                  return (
                    <button
                      key={voice.id}
                      onClick={() => handleVoiceSelect(voice)}
                      className={`relative flex h-[100px] w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-left transition-colors md:h-auto md:border-0 ${
                        isSelected
                          ? "border-[var(--border-strong)] bg-[var(--chat-accent-soft)] font-medium text-[var(--text-primary)] md:border-0 md:bg-transparent"
                          : "border-[var(--border-subtle)] bg-[var(--bg-main)]/60 text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] md:border-0 md:bg-transparent"
                      }`}
                    >
                      {isSelected && (
                        <motion.div
                          layoutId="activeVoiceTab"
                          className="absolute inset-0 z-0 hidden rounded-xl bg-[var(--chat-accent-soft)] md:block"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 35,
                          }}
                        />
                      )}

                      <div className="flex items-center gap-2 md:gap-2.5 truncate z-10 min-w-0">
                        {isThisLoading ? (
                          <Loader2
                            size={14}
                            className="shrink-0 z-10 animate-spin text-[var(--google-blue)]"
                          />
                        ) : (
                          <Mic
                            size={14}
                            className={`shrink-0 z-10 ${
                              isSelected || isThisPlaying
                                ? "text-[var(--google-blue)] opacity-100"
                                : "opacity-60"
                            }`}
                          />
                        )}
                        <div className="min-w-0 truncate z-10">
                          <div className="truncate">{display.name}</div>
                          {subLabel && (
                            <div className="flex items-center gap-1.5 text-[10px] font-normal text-[var(--text-secondary)] truncate mt-0.5">
                              <span className="truncate">{subLabel}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {isSelected && (
                        <div className="h-4 w-4 rounded-full bg-[var(--google-blue)] flex items-center justify-center text-white shrink-0 z-10">
                          <Check size={10} strokeWidth={3} />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Main Content Panel (Hidden on mobile, visible from md up) */}
      <div className="hidden md:flex flex-1 min-w-0 min-h-0 flex-col md:h-full overflow-y-auto relative">
        {/* Absolute Background Strands Layer */}
        <div className="absolute inset-0 z-0 flex items-center justify-center pointer-events-none overflow-hidden opacity-50">
          <div className="flex items-center justify-center w-full h-full">
            <Strands
              colors={["#4285f4", "#ea4335", "#fbbc05", "#34a853"]}
              count={4}
              speed={0.5}
              amplitude={1}
              waviness={0.5}
              thickness={0.7}
              glow={1}
              taper={4}
              spread={1}
              intensity={0.6}
              saturation={1.8}
              opacity={0.8}
              scale={2}
              glass={false}
              refraction={1}
              dispersion={1}
              glassSize={1}
              hueShift={0}
            />
          </div>
        </div>

        {/* Foreground Content Body */}
        <div className="relative z-10 flex-1 flex flex-col justify-between p-6 h-full">
          {selectedVoiceObj ? (
            <div className="flex flex-col h-full justify-between space-y-4">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 shrink-0">
                    <LazyImage
                      src="./logo.svg"
                      alt=""
                      width={32}
                      height={32}
                      className="w-full h-auto"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-[var(--text-main)] truncate">
                      {selectedVoiceMeta?.name}
                    </h3>
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[10px] text-[var(--text-secondary)] font-medium uppercase tracking-wider mt-0.5 break-words">
                      <span className="inline-flex items-center gap-1.5">
                        <CountryFlag
                          code={selectedVoiceMeta?.countryCode}
                          className="w-3.5 h-2.5"
                          label={selectedVoiceMeta?.languageLabel}
                        />
                        <span>{selectedVoiceMeta?.languageLabel}</span>
                      </span>
                      {metaParts.length > 0 && (
                        <span>
                          &bull; {metaParts.join(" \u2022 ")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {/* <p className="text-xs max-w-md text-[var(--text-secondary)] leading-relaxed">
                    {selectedVoiceObj.description}
                  </p> */}
                  <p className="text-[11px] max-w-md text-[var(--text-secondary)]/80 leading-relaxed">
                    Powered by ElevenLabs multilingual neural text-to-speech.
                    Your selected voice is saved automatically on this device.
                  </p>
                  {!isConfigured && (
                    <p className="text-[11px] max-w-md text-[var(--google-red)] leading-relaxed">
                      Add <code className="font-mono">ELEVENLABS_API_KEY</code>{" "}
                      to your backend environment variables to enable playback.
                    </p>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border-light)]/10 flex items-center justify-between">
                <span className="text-xs text-[var(--text-secondary)]">
                  Status:{" "}
                  <span className="text-[var(--text-main)] font-medium">
                    {statusLabel}
                  </span>
                </span>
                <button
                  onClick={() => speakDemo(selectedVoiceObj)}
                  className="flex cursor-pointer items-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--main)] shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
                >
                  {isSelectedActive && status === "loading" ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      Generating...
                    </>
                  ) : isSelectedActive && status === "playing" ? (
                    <>
                      <Square size={11} fill="currentColor" />
                      Stop Sample
                    </>
                  ) : (
                    <>
                      <Play size={13} fill="currentColor" />
                      Test Voice Sample
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center">
              <Speaker
                size={32}
                className="text-[var(--text-secondary)] opacity-40 mb-2"
              />
              <p className="text-xs text-[var(--text-secondary)]">
                No voice selected.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VoiceSelector;
