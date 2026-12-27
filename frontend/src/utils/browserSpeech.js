import { cleanMarkdownForSpeech } from "./speechText";

export const SPEECH_SPEED_RATES = {
  slow: 0.8,
  normal: 1.0,
  fast: 1.25,
};

export const getSpeechSpeedRate = (speed) =>
  SPEECH_SPEED_RATES[speed] || SPEECH_SPEED_RATES.normal;

export const isBrowserSpeechSynthesisSupported = () =>
  typeof window !== "undefined" && "speechSynthesis" in window;

export const isBrowserSpeechRecognitionSupported = () =>
  typeof window !== "undefined" &&
  Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

export const getAvailableBrowserVoices = () => {
  if (!isBrowserSpeechSynthesisSupported()) return [];
  try {
    return window.speechSynthesis.getVoices() || [];
  } catch {
    return [];
  }
};

export const findBrowserVoice = (voices, voiceIdentifier) => {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  if (voiceIdentifier) {
    const exactMatch = voices.find(
      (v) => v.voiceURI === voiceIdentifier || v.name === voiceIdentifier,
    );
    if (exactMatch) return exactMatch;
  }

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
};

let activeBrowserUtterance = null;

export const stopBrowserSpeech = () => {
  activeBrowserUtterance = null;
  if (!isBrowserSpeechSynthesisSupported()) return;
  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending || synth.paused) {
      synth.cancel();
    }
  } catch {
    // Ignore browser cancellation quirks
  }
};

export const speakWithBrowserSynthesis = ({
  text,
  voiceIdentifier = "",
  speed = "normal",
  onStart,
  onEnd,
  onError,
}) => {
  if (!isBrowserSpeechSynthesisSupported()) {
    onError?.("Browser speech synthesis is not supported.");
    return false;
  }

  const cleaned = cleanMarkdownForSpeech(text);
  if (!cleaned) {
    onEnd?.();
    return false;
  }

  stopBrowserSpeech();

  const synth = window.speechSynthesis;
  const voices = getAvailableBrowserVoices();
  const preferredVoice = findBrowserVoice(voices, voiceIdentifier);

  const utterance = new SpeechSynthesisUtterance(cleaned);
  if (preferredVoice) {
    utterance.voice = preferredVoice;
    utterance.lang = preferredVoice.lang || "en-US";
  } else {
    utterance.lang = "en-US";
  }
  utterance.rate = getSpeechSpeedRate(speed);
  utterance.pitch = 1.0;

  activeBrowserUtterance = utterance;

  utterance.onstart = () => {
    if (activeBrowserUtterance === utterance) {
      onStart?.();
    }
  };

  utterance.onend = () => {
    if (activeBrowserUtterance === utterance) {
      activeBrowserUtterance = null;
      onEnd?.();
    }
  };

  utterance.onerror = (event) => {
    if (activeBrowserUtterance === utterance) {
      activeBrowserUtterance = null;
      if (event?.error === "canceled" || event?.error === "interrupted") {
        onEnd?.();
      } else {
        onError?.("Unable to play speech with the selected voice.");
      }
    }
  };

  try {
    if (synth.paused) synth.resume();
    // Small tick delay avoids Chromium same-tick cancel+speak drop
    setTimeout(() => {
      if (activeBrowserUtterance === utterance) {
        synth.speak(utterance);
      }
    }, 40);
    return true;
  } catch {
    activeBrowserUtterance = null;
    onError?.("Unable to start speech synthesis.");
    return false;
  }
};
