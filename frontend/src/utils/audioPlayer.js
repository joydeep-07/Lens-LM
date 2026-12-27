import api from "../api/axios";
import endpoints from "../api/endpoints";

let activeAudio = null;
let activeObjectUrl = null;
let activeAbortController = null;
let activeStopCallback = null;

export const stopActiveAudio = () => {
  if (activeAbortController) {
    activeAbortController.abort();
    activeAbortController = null;
  }

  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    activeAudio.pause();
    activeAudio.src = "";
    activeAudio = null;
  }

  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }

  if (activeStopCallback) {
    const callback = activeStopCallback;
    activeStopCallback = null;
    callback();
  }
};

const extractBlobErrorMessage = async (error) => {
  const fallback =
    error?.response?.data?.message ||
    error?.message ||
    "Unable to play ElevenLabs voice right now.";

  if (error?.response?.data instanceof Blob) {
    try {
      const text = await error.response.data.text();
      const parsed = JSON.parse(text);
      if (parsed?.message) {
        return parsed.message;
      }
    } catch {
      // Ignore invalid JSON
    }
  }

  return fallback;
};

/**
 * Generates speech via the backend ElevenLabs proxy (or plays a provided
 * previewUrl directly) and manages singleton playback so voices never overlap.
 */
export const playVoiceAudio = async ({
  text,
  voiceId,
  previewUrl = null,
  playbackRate = 1.0,
  onStart,
  onEnd,
  onStop,
}) => {
  stopActiveAudio();

  const controller = new AbortController();
  activeAbortController = controller;
  activeStopCallback = onStop || null;

  try {
    let audioSrc = previewUrl;

    if (!audioSrc) {
      const response = await api.post(
        endpoints.synthesizeSpeech,
        { text, voiceId },
        {
          responseType: "blob",
          signal: controller.signal,
        },
      );

      if (controller.signal.aborted) {
        return;
      }

      const audioBlob = response.data;
      audioSrc = URL.createObjectURL(audioBlob);
      activeObjectUrl = audioSrc;
    }

    if (controller.signal.aborted) {
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
        activeObjectUrl = null;
      }
      return;
    }

    const audio = new Audio(audioSrc);
    if (typeof playbackRate === "number" && Number.isFinite(playbackRate)) {
      audio.playbackRate = Math.min(2.0, Math.max(0.5, playbackRate));
    }
    activeAudio = audio;

    await new Promise((resolve, reject) => {
      let settled = false;

      const finish = (cb) => {
        if (settled) return;
        settled = true;
        cb();
      };

      audio.onended = () => {
        if (activeAudio === audio) {
          activeAudio = null;
          if (activeObjectUrl) {
            URL.revokeObjectURL(activeObjectUrl);
            activeObjectUrl = null;
          }
          activeAbortController = null;
          activeStopCallback = null;
        }
        onEnd?.();
      };

      audio.onerror = () => {
        if (activeAudio === audio) {
          activeAudio = null;
          if (activeObjectUrl) {
            URL.revokeObjectURL(activeObjectUrl);
            activeObjectUrl = null;
          }
          activeAbortController = null;
          activeStopCallback = null;
        }
        finish(() => reject(new Error("Audio stream failed to load.")));
      };

      audio
        .play()
        .then(() => {
          if (activeAudio === audio && !controller.signal.aborted) {
            onStart?.();
          }
          finish(resolve);
        })
        .catch((playErr) => {
          finish(() => reject(playErr));
        });
    });
  } catch (error) {
    if (error?.name === "CanceledError" || error?.code === "ERR_CANCELED") {
      return;
    }

    // If previewUrl failed to play directly, clear and surface error
    if (activeAbortController === controller) {
      activeAbortController = null;
    }
    if (activeAudio) {
      activeAudio.pause();
      activeAudio = null;
    }
    if (activeObjectUrl) {
      URL.revokeObjectURL(activeObjectUrl);
      activeObjectUrl = null;
    }
    activeStopCallback = null;

    const message = await extractBlobErrorMessage(error);
    throw new Error(message, { cause: error });
  }
};
