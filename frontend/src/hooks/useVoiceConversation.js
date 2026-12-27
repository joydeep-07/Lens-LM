import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { cleanMarkdownForSpeech } from "../utils/speechText";

const SILENCE_SUBMIT_MS = 1800;
const INCOMPLETE_SENTENCE_EXTEND_MS = 2600;
const ECHO_GUARD_RESUME_MS = 450;
const AUTO_RESTART_DELAY_MS = 250;
const SPEECH_KEEPALIVE_MS = 10000;
const MAX_CONSECUTIVE_ERRORS = 3;

// Common trailing words that indicate the speaker may still be mid-sentence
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

function selectPreferredVoice() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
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
 * Hands-free, continuous two-way voice conversation hook built exclusively on
 * browser SpeechRecognition and SpeechSynthesis APIs.
 *
 * State machine:
 *   idle -> listening -> processing -> generating -> speaking -> resuming -> listening ...
 * Remains active until the user explicitly calls `stopConversation()`.
 */
export function useVoiceConversation({
  onTranscriptChange,
  onSendMessage,
  onBeforeStart,
}) {
  const [voiceState, setVoiceState] = useState("idle");
  const [isActive, setIsActive] = useState(false);

  const sessionActiveRef = useRef(false);
  const sessionEpochRef = useRef(0);
  const voiceStateRef = useRef("idle");
  const recognitionRef = useRef(null);
  const isRecognizingRef = useRef(false);
  const hasSubmittedTurnRef = useRef(false);
  const latestTranscriptRef = useRef("");
  const lastSubmittedRef = useRef("");
  const consecutiveErrorsRef = useRef(0);
  const probeStreamRef = useRef(null);

  const silenceTimerRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const restartTimerRef = useRef(null);
  const speechKeepAliveRef = useRef(null);

  const onTranscriptChangeRef = useRef(onTranscriptChange);
  const onSendMessageRef = useRef(onSendMessage);
  const onBeforeStartRef = useRef(onBeforeStart);

  useEffect(() => {
    onTranscriptChangeRef.current = onTranscriptChange;
    onSendMessageRef.current = onSendMessage;
    onBeforeStartRef.current = onBeforeStart;
  });

  const setStateSafe = useCallback((next) => {
    voiceStateRef.current = next;
    setVoiceState(next);
  }, []);

  const clearAllTimers = useCallback(() => {
    if (silenceTimerRef.current) {
      window.clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
    if (resumeTimerRef.current) {
      window.clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
    if (restartTimerRef.current) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (speechKeepAliveRef.current) {
      window.clearInterval(speechKeepAliveRef.current);
      speechKeepAliveRef.current = null;
    }
  }, []);

  const releaseProbeStream = useCallback(() => {
    if (probeStreamRef.current) {
      probeStreamRef.current.getTracks().forEach((track) => track.stop());
      probeStreamRef.current = null;
    }
  }, []);

  const teardownRecognition = useCallback((abort = true) => {
    const rec = recognitionRef.current;
    recognitionRef.current = null;
    isRecognizingRef.current = false;
    if (!rec) return;

    rec.onstart = null;
    rec.onresult = null;
    rec.onerror = null;
    rec.onend = null;

    try {
      if (abort) rec.abort();
      else rec.stop();
    } catch {
      // Recognition may already be stopped
    }
  }, []);

  const cancelSpeech = useCallback(() => {
    if (speechKeepAliveRef.current) {
      window.clearInterval(speechKeepAliveRef.current);
      speechKeepAliveRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore synthesis cancel errors
      }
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
    releaseProbeStream();

    setIsActive(false);
    setStateSafe("idle");
  }, [clearAllTimers, teardownRecognition, cancelSpeech, releaseProbeStream, setStateSafe]);

  // Ref holder so listening/speaking callbacks can call each other cleanly
  const startListeningTurnRef = useRef(() => {});

  const scheduleResumeListening = useCallback(
    (epoch, delayMs = ECHO_GUARD_RESUME_MS) => {
      if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) return;
      if (resumeTimerRef.current) {
        window.clearTimeout(resumeTimerRef.current);
      }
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

  const speakResponse = useCallback(
    (rawText, epoch) => {
      if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) return;

      const spokenText = cleanMarkdownForSpeech(rawText);
      if (
        !spokenText ||
        typeof window === "undefined" ||
        !("speechSynthesis" in window)
      ) {
        scheduleResumeListening(epoch, ECHO_GUARD_RESUME_MS);
        return;
      }

      // Ensure recognition is completely stopped before speaking (echo guard)
      teardownRecognition(true);
      cancelSpeech();
      setStateSafe("speaking");

      const utterance = new SpeechSynthesisUtterance(spokenText);
      const preferredVoice = selectPreferredVoice();
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }
      utterance.lang = preferredVoice?.lang || "en-US";
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      let settled = false;
      const finishSpeaking = () => {
        if (settled) return;
        settled = true;
        if (speechKeepAliveRef.current) {
          window.clearInterval(speechKeepAliveRef.current);
          speechKeepAliveRef.current = null;
        }
        if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
          return;
        }
        scheduleResumeListening(epoch, ECHO_GUARD_RESUME_MS);
      };

      utterance.onend = finishSpeaking;
      utterance.onerror = (event) => {
        // Ignore deliberate cancellations when user ends session
        if (
          event?.error !== "canceled" &&
          event?.error !== "interrupted" &&
          sessionActiveRef.current &&
          epoch === sessionEpochRef.current
        ) {
          toast.error("Speech playback encountered an error. Resuming listening.");
        }
        finishSpeaking();
      };

      try {
        window.speechSynthesis.speak(utterance);

        // Workaround for Chrome silently pausing long SpeechSynthesis utterances
        speechKeepAliveRef.current = window.setInterval(() => {
          if (
            !sessionActiveRef.current ||
            epoch !== sessionEpochRef.current ||
            !window.speechSynthesis.speaking
          ) {
            if (speechKeepAliveRef.current) {
              window.clearInterval(speechKeepAliveRef.current);
              speechKeepAliveRef.current = null;
            }
            return;
          }
          if (!window.speechSynthesis.paused) {
            window.speechSynthesis.pause();
            window.speechSynthesis.resume();
          }
        }, SPEECH_KEEPALIVE_MS);
      } catch {
        finishSpeaking();
      }
    },
    [teardownRecognition, cancelSpeech, setStateSafe, scheduleResumeListening],
  );

  const submitRecognizedUtterance = useCallback(
    async (epoch) => {
      if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) return;
      if (hasSubmittedTurnRef.current) return;

      const text = latestTranscriptRef.current.trim();
      if (!text) return;

      // Guard against duplicate back-to-back submission
      if (
        voiceStateRef.current === "generating" ||
        voiceStateRef.current === "speaking"
      ) {
        return;
      }

      hasSubmittedTurnRef.current = true;
      lastSubmittedRef.current = text;
      latestTranscriptRef.current = "";

      if (silenceTimerRef.current) {
        window.clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = null;
      }

      // Stop mic before sending & speaking to avoid picking up our own TTS
      setStateSafe("processing");
      teardownRecognition(true);

      // Populate input visibly just like a typed message
      onTranscriptChangeRef.current?.(text);

      // Transition to generating & send via existing Lens LM submit handler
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
        // Still keep the voice session alive and listen again
        scheduleResumeListening(epoch, ECHO_GUARD_RESUME_MS);
      }
    },
    [setStateSafe, teardownRecognition, speakResponse, scheduleResumeListening],
  );

  const startListeningTurn = useCallback(
    (epoch) => {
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
      hasSubmittedTurnRef.current = false;
      latestTranscriptRef.current = "";

      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = "en-US";
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
          teardownRecognition(true);
          return;
        }
        isRecognizingRef.current = true;
        consecutiveErrorsRef.current = 0;
        setStateSafe("listening");
      };

      recognition.onresult = (event) => {
        if (
          !sessionActiveRef.current ||
          epoch !== sessionEpochRef.current ||
          hasSubmittedTurnRef.current
        ) {
          return;
        }

        let finalTranscript = "";
        let interimTranscript = "";
        for (let i = 0; i < event.results.length; i++) {
          const result = event.results[i];
          const chunk = result[0]?.transcript || "";
          if (result.isFinal) {
            finalTranscript += chunk;
          } else {
            interimTranscript += chunk;
          }
        }

        const combined = `${finalTranscript}${interimTranscript}`
          .replace(/\s+/g, " ")
          .trim();
        if (!combined) return;

        latestTranscriptRef.current = combined;
        onTranscriptChangeRef.current?.(combined);
        setStateSafe("listening");

        if (silenceTimerRef.current) {
          window.clearTimeout(silenceTimerRef.current);
        }

        const isLikelyIncomplete = INCOMPLETE_TAIL_RE.test(combined);
        const waitMs = isLikelyIncomplete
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
        if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
          return;
        }

        const code = event?.error || "";

        // Benign browser silence/abort events — let onend handle restart cleanly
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
          toast.error("Voice recognition stopped due to repeated errors.");
          stopConversation();
        }
      };

      recognition.onend = () => {
        isRecognizingRef.current = false;
        if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
          return;
        }

        // If we already captured speech and haven't submitted yet, submit it now
        if (
          !hasSubmittedTurnRef.current &&
          latestTranscriptRef.current.trim() &&
          voiceStateRef.current === "listening"
        ) {
          void submitRecognizedUtterance(epoch);
          return;
        }

        // Spontaneous Chromium end while idle-listening: restart smoothly
        if (voiceStateRef.current === "listening") {
          if (restartTimerRef.current) {
            window.clearTimeout(restartTimerRef.current);
          }
          restartTimerRef.current = window.setTimeout(() => {
            restartTimerRef.current = null;
            if (
              sessionActiveRef.current &&
              epoch === sessionEpochRef.current &&
              voiceStateRef.current === "listening"
            ) {
              startListeningTurnRef.current(epoch);
            }
          }, AUTO_RESTART_DELAY_MS);
        }
      };

      recognitionRef.current = recognition;

      try {
        recognition.start();
      } catch {
        // Retry once after a short delay if browser says recognition is still releasing
        if (restartTimerRef.current) {
          window.clearTimeout(restartTimerRef.current);
        }
        restartTimerRef.current = window.setTimeout(() => {
          restartTimerRef.current = null;
          if (sessionActiveRef.current && epoch === sessionEpochRef.current) {
            try {
              recognition.start();
            } catch {
              toast.error("Unable to start microphone listening.");
              stopConversation();
            }
          }
        }, 300);
      }
    },
    [stopConversation, teardownRecognition, setStateSafe, submitRecognizedUtterance],
  );

  useEffect(() => {
    startListeningTurnRef.current = startListeningTurn;
  }, [startListeningTurn]);

  const startConversation = useCallback(async () => {
    const SpeechRecognition = getSpeechRecognitionCtor();
    if (!SpeechRecognition) {
      toast.error(
        "Hands-free voice conversation is not supported in this browser. Try Chrome or Edge.",
      );
      return;
    }

    onBeforeStartRef.current?.();
    cancelSpeech();
    clearAllTimers();
    teardownRecognition(true);

    const epoch = sessionEpochRef.current + 1;
    sessionEpochRef.current = epoch;
    sessionActiveRef.current = true;
    consecutiveErrorsRef.current = 0;
    hasSubmittedTurnRef.current = false;
    latestTranscriptRef.current = "";

    setIsActive(true);
    setStateSafe("listening");

    // Pre-request microphone permission explicitly for reliable UX and error handling
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        // Release the raw probe stream immediately so SpeechRecognition owns the mic cleanly
        probeStreamRef.current = stream;
        releaseProbeStream();
      } catch (err) {
        if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) {
          return;
        }
        const denied =
          err?.name === "NotAllowedError" ||
          err?.name === "PermissionDeniedError";
        toast.error(
          denied
            ? "Microphone permission denied. Please allow microphone access to start voice conversation."
            : "Could not access your microphone. Please check your device settings.",
        );
        stopConversation();
        return;
      }
    }

    if (!sessionActiveRef.current || epoch !== sessionEpochRef.current) return;

    // Warm up voice list in browsers that load voices asynchronously
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }

    startListeningTurnRef.current(epoch);
  }, [
    cancelSpeech,
    clearAllTimers,
    teardownRecognition,
    releaseProbeStream,
    setStateSafe,
    stopConversation,
  ]);

  const toggleConversation = useCallback(() => {
    if (sessionActiveRef.current) {
      stopConversation();
    } else {
      void startConversation();
    }
  }, [startConversation, stopConversation]);

  // Clean up all mic, recognition, timer, and synthesis resources on unmount
  useEffect(() => {
    return () => {
      sessionActiveRef.current = false;
      sessionEpochRef.current += 1;
      clearAllTimers();
      teardownRecognition(true);
      cancelSpeech();
      releaseProbeStream();
    };
  }, [clearAllTimers, teardownRecognition, cancelSpeech, releaseProbeStream]);

  return {
    voiceState,
    isVoiceConversationActive: isActive,
    startConversation,
    stopConversation,
    toggleConversation,
  };
}
