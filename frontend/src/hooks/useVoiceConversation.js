import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { cleanMarkdownForSpeech } from "../utils/speechText";
import { findBrowserVoice, getSpeechSpeedRate } from "../utils/browserSpeech";
import { playVoiceAudio, stopActiveAudio } from "../utils/audioPlayer";
import { DEFAULT_VOICE_ID } from "../constants/voices";

const SILENCE_SUBMIT_MS = 1600;
const INCOMPLETE_SENTENCE_EXTEND_MS = 2400;
const ECHO_GUARD_RESUME_MS = 500;
const AUTO_RESTART_DELAY_MS = 280;
const SPEAK_AFTER_CANCEL_MS = 60;
const START_WATCHDOG_MS = 3500;
const MAX_CHUNK_CHARS = 190;
const MAX_CONSECUTIVE_ERRORS = 4;

// Trailing words indicating the speaker may still be mid-thought
const INCOMPLETE_TAIL_RE =
  /\b(and|or|but|because|so|that|which|who|with|for|from|into|about|to|of|in|on|at|the|a|an|is|are|was|were|will|would|could|should|like|if|when|then|as|by|my|your|our|their)$/i;

const FATAL_ERRORS = new Set([
  "not-allowed",
  "service-not-allowed",
  "audio-capture",
  "language-not-supported",
]);

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function getSpeechSynthesis() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  return window.speechSynthesis;
}

function selectPreferredVoice() {
  const synth = getSpeechSynthesis();
  if (!synth) return null;
  const voices = synth.getVoices();
  if (!voices.length) return null;

  return (
    voices.find(
      (v) =>
        v.lang?.startsWith("en") &&
        /Natural|Google|Enhanced|Premium|Neural/i.test(v.name),
    ) ||
    voices.find((v) => v.lang?.startsWith("en")) ||
    voices[0] ||
    null
  );
}

/**
 * Splits cleaned spoken text into natural sentence-sized chunks so Chromium /
 * Android / Safari never silently truncate or stall long utterances.
 */
function splitIntoSpeechChunks(text, maxLen = MAX_CHUNK_CHARS) {
  const normalized = (text || "").replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  const sentences = normalized.match(/[^.!?]+[.!?]*\s*/g) || [normalized];
  const chunks = [];
  let current = "";

  const pushOversized = (segment) => {
    const parts = segment.split(/(?<=,|;|:)\s+/);
    let buf = "";
    for (const part of parts) {
      if ((buf + " " + part).trim().length <= maxLen) {
        buf = (buf + " " + part).trim();
      } else {
        if (buf) chunks.push(buf);
        if (part.length <= maxLen) {
          buf = part.trim();
        } else {
          // Final word-boundary split for very long unbroken clauses
          const words = part.trim().split(/\s+/);
          buf = "";
          for (const word of words) {
            if ((buf + " " + word).trim().length <= maxLen) {
              buf = (buf + " " + word).trim();
            } else {
              if (buf) chunks.push(buf);
              buf = word;
            }
          }
        }
      }
    }
    if (buf) chunks.push(buf);
  };

  for (const rawSentence of sentences) {
    const sentence = rawSentence.trim();
    if (!sentence) continue;

    if ((current + " " + sentence).trim().length <= maxLen) {
      current = (current + " " + sentence).trim();
    } else {
      if (current) {
        chunks.push(current);
        current = "";
      }
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        pushOversized(sentence);
      }
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

/**
 * Reliable, hands-free continuous two-way voice conversation hook built on
 * browser SpeechRecognition and SpeechSynthesis APIs.
 *
 * State machine:
 *   idle -> listening -> processing -> generating -> speaking -> resuming -> listening ...
 * Stays active until the user explicitly calls `stopConversation()`.
 */
export function useVoiceConversation({
  onTranscriptChange,
  onSendMessage,
  onBeforeStart,
  voiceSettings = {},
}) {
  const [voiceState, setVoiceState] = useState("idle");
  const [isActive, setIsActive] = useState(false);

  const voiceSettingsRef = useRef(voiceSettings);
  useEffect(() => {
    voiceSettingsRef.current = voiceSettings;
  }, [voiceSettings]);

  const sessionActiveRef = useRef(false);
  const sessionEpochRef = useRef(0);
  const voiceStateRef = useRef("idle");
  const recognitionRef = useRef(null);
  const activeUtteranceRef = useRef(null); // prevents GC from dropping onend in Chrome
  const hasSubmittedTurnRef = useRef(false);
  const latestTranscriptRef = useRef("");
  const consecutiveErrorsRef = useRef(0);
  const cachedVoiceRef = useRef(null);

  const silenceTimerRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const restartTimerRef = useRef(null);
  const speakDelayTimerRef = useRef(null);
  const chunkWatchdogRef = useRef(null);

  const onTranscriptChangeRef = useRef(onTranscriptChange);
  const onSendMessageRef = useRef(onSendMessage);
  const onBeforeStartRef = useRef(onBeforeStart);

  useEffect(() => {
    onTranscriptChangeRef.current = onTranscriptChange;
    onSendMessageRef.current = onSendMessage;
    onBeforeStartRef.current = onBeforeStart;
  });

  // Cache preferred browser voice as soon as voices finish loading
  useEffect(() => {
    const synth = getSpeechSynthesis();
    if (!synth) return undefined;

    const refreshVoice = () => {
      cachedVoiceRef.current = selectPreferredVoice();
    };
    refreshVoice();

    if (typeof synth.addEventListener === "function") {
      synth.addEventListener("voiceschanged", refreshVoice);
      return () => synth.removeEventListener("voiceschanged", refreshVoice);
    }

    const prevHandler = synth.onvoiceschanged;
    synth.onvoiceschanged = refreshVoice;
    return () => {
      synth.onvoiceschanged = prevHandler ?? null;
    };
  }, []);

  const setStateSafe = useCallback((next) => {
    voiceStateRef.current = next;
    setVoiceState(next);
  }, []);

  const clearTimer = (ref) => {
    if (ref.current !== null) {
      window.clearTimeout(ref.current);
      ref.current = null;
    }
  };

  const clearAllTimers = useCallback(() => {
    clearTimer(silenceTimerRef);
    clearTimer(resumeTimerRef);
    clearTimer(restartTimerRef);
    clearTimer(speakDelayTimerRef);
    clearTimer(chunkWatchdogRef);
  }, []);

  const teardownRecognition = useCallback((abort = true) => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    if (!rec) return;

    rec.onstart = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;

    try {
      if (abort) rec.abort();
      else rec.stop();
    } catch {
      // Already stopped
    }
  }, []);

  const cancelSpeech = useCallback(() => {
    clearTimer(speakDelayTimerRef);
    clearTimer(chunkWatchdogRef);
    activeUtteranceRef.current = null;
    stopActiveAudio();

    const synth = getSpeechSynthesis();
    if (!synth) return;
    try {
      if (synth.speaking || synth.pending || synth.paused) {
        synth.cancel();
      }
    } catch {
      // Ignore synthesis cancel errors
    }
  }, []);

  const stopConversation = useCallback(() => {
    sessionActiveRef.current = false;
    sessionEpochRef.current += 1;
    hasSubmittedTurnRef.current = false;
    latestTranscriptRef.current = "";
    consecutiveErrorsRef.current = 0;

    clearAllTimers();
    teardownRecognition(true);
    cancelSpeech();

    setIsActive(false);
    setStateSafe("idle");
  }, [clearAllTimers, teardownRecognition, cancelSpeech, setStateSafe]);

  const startListeningTurnRef = useRef(() => {});

  const scheduleResumeListening = useCallback(
    (epoch, delayMs = ECHO_GUARD_RESUME_MS) => {
      if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) return;
      clearTimer(resumeTimerRef);
      setStateSafe("resuming");

      resumeTimerRef.current = window.setTimeout(() => {
        resumeTimerRef.current = null;
        if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
          return;
        }
        startListeningTurnRef.current(epoch);
      }, delayMs);
    },
    [setStateSafe],
  );

  const speakWithBrowserFallback = useCallback(
    (spokenText, currentVoiceSettings, epoch) => {
      const synth = getSpeechSynthesis();
      const chunks = splitIntoSpeechChunks(spokenText);

      if (!synth || chunks.length === 0) {
        scheduleResumeListening(epoch, ECHO_GUARD_RESUME_MS);
        return;
      }

      const availableVoices = synth.getVoices ? synth.getVoices() : [];
      const preferredVoice =
        findBrowserVoice(
          availableVoices,
          currentVoiceSettings.selectedBrowserVoice,
        ) ||
        cachedVoiceRef.current ||
        selectPreferredVoice();
      if (preferredVoice) {
        cachedVoiceRef.current = preferredVoice;
      }
      const speechRate = getSpeechSpeedRate(currentVoiceSettings.speechSpeed);

      let chunkIndex = 0;

      const playNextChunk = () => {
        if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
          activeUtteranceRef.current = null;
          return;
        }

        if (chunkIndex >= chunks.length) {
          clearTimer(chunkWatchdogRef);
          activeUtteranceRef.current = null;
          scheduleResumeListening(epoch, ECHO_GUARD_RESUME_MS);
          return;
        }

        const chunkText = chunks[chunkIndex];
        chunkIndex += 1;

        const utterance = new SpeechSynthesisUtterance(chunkText);
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
        utterance.lang = preferredVoice?.lang || "en-US";
        utterance.rate = speechRate;
        utterance.pitch = 1.0;

        // Keep strong ref so Chromium GC never silently discards onend
        activeUtteranceRef.current = utterance;

        let settled = false;
        const finishChunk = () => {
          if (settled) return;
          settled = true;
          clearTimer(chunkWatchdogRef);
          if (activeUtteranceRef.current === utterance) {
            activeUtteranceRef.current = null;
          }
          if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
            return;
          }
          // Brief micro-gap yields cleaner pacing and avoids Chrome queue drop
          speakDelayTimerRef.current = window.setTimeout(() => {
            speakDelayTimerRef.current = null;
            playNextChunk();
          }, 30);
        };

        // Safety watchdog: if TTS never starts/ends (muted tab/browser bug), never deadlock
        const armWatchdog = (ms) => {
          clearTimer(chunkWatchdogRef);
          chunkWatchdogRef.current = window.setTimeout(() => {
            chunkWatchdogRef.current = null;
            if (!settled) {
              try {
                if (synth.speaking || synth.pending) synth.cancel();
              } catch {
                // ignore
              }
              finishChunk();
            }
          }, ms);
        };

        utterance.onstart = () => {
          if (settled) return;
          armWatchdog(Math.max(8000, chunkText.length * 110 + 6000));
        };

        utterance.onend = finishChunk;
        utterance.onerror = (event) => {
          if (
            event?.error !== "canceled" &&
            event?.error !== "interrupted" &&
            sessionActiveRef.current &&
            epoch === sessionEpochRef.current
          ) {
            finishChunk();
            return;
          }
          settled = true;
          clearTimer(chunkWatchdogRef);
          if (activeUtteranceRef.current === utterance) {
            activeUtteranceRef.current = null;
          }
        };

        try {
          if (synth.paused) {
            synth.resume();
          }
          armWatchdog(START_WATCHDOG_MS);
          synth.speak(utterance);
        } catch {
          finishChunk();
        }
      };

      // Delay after cancel() avoids the infamous Chromium same-tick cancel+speak drop bug
      speakDelayTimerRef.current = window.setTimeout(() => {
        speakDelayTimerRef.current = null;
        playNextChunk();
      }, SPEAK_AFTER_CANCEL_MS);
    },
    [scheduleResumeListening],
  );

  const speakResponse = useCallback(
    async (rawText, epoch) => {
      if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) return;

      const currentVoiceSettings = voiceSettingsRef.current || {};
      if (currentVoiceSettings.voiceOutput === false) {
        scheduleResumeListening(epoch, ECHO_GUARD_RESUME_MS);
        return;
      }

      const spokenText = cleanMarkdownForSpeech(rawText);
      if (!spokenText) {
        scheduleResumeListening(epoch, ECHO_GUARD_RESUME_MS);
        return;
      }

      // Stop recognition completely before speaking to prevent acoustic echo
      teardownRecognition(true);
      cancelSpeech();
      setStateSafe("speaking");

      const selectedVoiceId =
        currentVoiceSettings.selectedVoiceId || DEFAULT_VOICE_ID;
      const playbackRate = getSpeechSpeedRate(currentVoiceSettings.speechSpeed);

      let audioFinished = false;
      const resumeOnce = () => {
        if (audioFinished) return;
        audioFinished = true;
        if (sessionActiveRef.current && epoch === sessionEpochRef.current) {
          scheduleResumeListening(epoch, ECHO_GUARD_RESUME_MS);
        }
      };

      // Speak using the user's selected ElevenLabs voice model first.
      try {
        await playVoiceAudio({
          text: spokenText,
          voiceId: selectedVoiceId,
          playbackRate,
          onEnd: resumeOnce,
        });
      } catch (err) {
        if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
          return;
        }
        console.warn(
          "[VoiceConversation] ElevenLabs playback failed, falling back to browser voice:",
          err?.message,
        );
        speakWithBrowserFallback(spokenText, currentVoiceSettings, epoch);
      }
    },
    [
      teardownRecognition,
      cancelSpeech,
      setStateSafe,
      scheduleResumeListening,
      speakWithBrowserFallback,
    ],
  );

  const submitRecognizedUtterance = useCallback(
    async (epoch) => {
      if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) return;
      if (hasSubmittedTurnRef.current) return;

      const text = latestTranscriptRef.current.trim();
      if (!text) return;

      if (
        voiceStateRef.current === "generating" ||
        voiceStateRef.current === "speaking"
      ) {
        return;
      }

      hasSubmittedTurnRef.current = true;
      latestTranscriptRef.current = "";
      clearTimer(silenceTimerRef);
      clearTimer(restartTimerRef);

      setStateSafe("processing");
      teardownRecognition(true);

      // Populate input visibly just like typed speech
      onTranscriptChangeRef.current?.(text);

      setStateSafe("generating");
      let reply;
      try {
        reply = await onSendMessageRef.current?.(text);
      } catch {
        reply = null;
      }

      if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) return;

      if (reply?.text) {
        speakResponse(reply.text, epoch);
      } else {
        scheduleResumeListening(epoch, ECHO_GUARD_RESUME_MS);
      }
    },
    [setStateSafe, teardownRecognition, speakResponse, scheduleResumeListening],
  );

  const startListeningTurn = useCallback(
    (epoch, attempt = 0) => {
      if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) return;
      if (
        voiceStateRef.current === "speaking" ||
        voiceStateRef.current === "generating"
      ) {
        return;
      }

      const SpeechRecognition = getSpeechRecognitionCtor();
      if (!SpeechRecognition) {
        stopConversation();
        return;
      }

      teardownRecognition(true);
      clearTimer(silenceTimerRef);
      clearTimer(restartTimerRef);
      hasSubmittedTurnRef.current = false;
      latestTranscriptRef.current = "";

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = navigator.language?.startsWith("en")
        ? navigator.language
        : "en-US";
      recognition.maxAlternatives = 1;

      recognitionRef.current = recognition;

      recognition.onstart = () => {
        if (
          !sessionActiveRef.current ||
          epoch !== sessionEpochRef.current ||
          recognitionRef.current !== recognition
        ) {
          try {
            recognition.abort();
          } catch {
            // ignore
          }
          return;
        }
        consecutiveErrorsRef.current = 0;
        setStateSafe("listening");
      };

      recognition.onresult = (event) => {
        if (
          !sessionActiveRef.current ||
          epoch !== sessionEpochRef.current ||
          recognitionRef.current !== recognition ||
          hasSubmittedTurnRef.current
        ) {
          return;
        }

        const finalParts = [];
        const interimParts = [];
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const chunk = (result[0]?.transcript || "").trim();
          if (!chunk) continue;
          if (result.isFinal) {
            finalParts.push(chunk);
          } else {
            interimParts.push(chunk);
          }
        }

        const combined = [...finalParts, ...interimParts]
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();

        if (!combined) return;

        latestTranscriptRef.current = combined;
        onTranscriptChangeRef.current?.(combined);
        setStateSafe("listening");

        clearTimer(silenceTimerRef);
        const waitMs = INCOMPLETE_TAIL_RE.test(combined)
          ? INCOMPLETE_SENTENCE_EXTEND_MS
          : SILENCE_SUBMIT_MS;

        silenceTimerRef.current = window.setTimeout(() => {
          silenceTimerRef.current = null;
          if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
            return;
          }
          if (latestTranscriptRef.current.trim()) {
            void submitRecognizedUtterance(epoch);
          }
        }, waitMs);
      };

      recognition.onerror = (event) => {
        if (
          !sessionActiveRef.current ||
          epoch !== sessionEpochRef.current ||
          recognitionRef.current !== recognition
        ) {
          return;
        }

        const code = event?.error || "";
        if (code === "no-speech" || code === "aborted") {
          return;
        }

        if (FATAL_ERRORS.has(code)) {
          const message =
            code === "not-allowed" || code === "service-not-allowed"
              ? "Microphone access was denied. Allow mic permission to use voice conversation."
              : code === "audio-capture"
                ? "No microphone was detected on this device."
                : "Speech recognition language is not supported in this browser.";
          toast.error(message);
          stopConversation();
          return;
        }

        consecutiveErrorsRef.current += 1;
        if (consecutiveErrorsRef.current >= MAX_CONSECUTIVE_ERRORS) {
          toast.error(
            "Voice recognition paused due to network or browser errors. Click the voice button to retry.",
          );
          stopConversation();
        }
      };

      recognition.onend = () => {
        if (
          !sessionActiveRef.current ||
          epoch !== sessionEpochRef.current ||
          recognitionRef.current !== recognition
        ) {
          return;
        }

        recognitionRef.current = null;

        // Submit any captured utterance when browser closes the turn early
        if (
          !hasSubmittedTurnRef.current &&
          latestTranscriptRef.current.trim() &&
          voiceStateRef.current === "listening"
        ) {
          void submitRecognizedUtterance(epoch);
          return;
        }

        // Otherwise keep listening continuously across browser silence timeouts
        if (voiceStateRef.current === "listening") {
          clearTimer(restartTimerRef);
          restartTimerRef.current = window.setTimeout(() => {
            restartTimerRef.current = null;
            if (
              sessionActiveRef.current &&
              epoch === sessionEpochRef.current &&
              voiceStateRef.current === "listening"
            ) {
              startListeningTurnRef.current(epoch, 0);
            }
          }, AUTO_RESTART_DELAY_MS);
        }
      };

      try {
        recognition.start();
      } catch {
        recognitionRef.current = null;
        if (attempt < 2) {
          // Always retry with a FRESH SpeechRecognition instance (never reuse a failed one)
          clearTimer(restartTimerRef);
          restartTimerRef.current = window.setTimeout(() => {
            restartTimerRef.current = null;
            if (sessionActiveRef.current && epoch === sessionEpochRef.current) {
              startListeningTurnRef.current(epoch, attempt + 1);
            }
          }, 350);
        } else {
          toast.error("Unable to start microphone listening.");
          stopConversation();
        }
      }
    },
    [stopConversation, teardownRecognition, setStateSafe, submitRecognizedUtterance],
  );

  useEffect(() => {
    startListeningTurnRef.current = startListeningTurn;
  }, [startListeningTurn]);

  const startConversation = useCallback(() => {
    if (voiceSettingsRef.current?.voiceInput === false) {
      toast.info("Voice input is disabled in Voice Settings.");
      return;
    }

    const SpeechRecognition = getSpeechRecognitionCtor();
    if (!SpeechRecognition) {
      toast.error(
        "Hands-free voice conversation is not supported in this browser. Try Chrome or Edge.",
      );
      return;
    }

    onBeforeStartRef.current?.();
    clearAllTimers();
    teardownRecognition(true);
    cancelSpeech();

    const epoch = sessionEpochRef.current + 1;
    sessionEpochRef.current = epoch;
    sessionActiveRef.current = true;
    consecutiveErrorsRef.current = 0;
    hasSubmittedTurnRef.current = false;
    latestTranscriptRef.current = "";

    setIsActive(true);
    setStateSafe("listening");

    // Unlock SpeechSynthesis synchronously inside the user gesture for Safari/mobile Chrome
    const synth = getSpeechSynthesis();
    if (synth) {
      try {
        cachedVoiceRef.current = selectPreferredVoice();
        const unlock = new SpeechSynthesisUtterance("");
        unlock.volume = 0;
        synth.speak(unlock);
      } catch {
        // Ignore unlock errors
      }
    }

    // Start SpeechRecognition directly inside the user gesture (no getUserMedia hardware lock!)
    startListeningTurnRef.current(epoch, 0);
  }, [clearAllTimers, teardownRecognition, cancelSpeech, setStateSafe]);

  const toggleConversation = useCallback(() => {
    if (sessionActiveRef.current) {
      stopConversation();
    } else {
      startConversation();
    }
  }, [startConversation, stopConversation]);

  // Clean up all timers, recognition, and synthesis resources on unmount
  useEffect(() => {
    return () => {
      sessionActiveRef.current = false;
      sessionEpochRef.current += 1;
      clearAllTimers();
      teardownRecognition(true);
      cancelSpeech();
    };
  }, [clearAllTimers, teardownRecognition, cancelSpeech]);

  return {
    voiceState,
    isVoiceConversationActive: isActive,
    startConversation,
    stopConversation,
    toggleConversation,
  };
}
