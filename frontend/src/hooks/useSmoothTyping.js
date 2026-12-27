import { useEffect, useMemo, useRef, useState } from "react";
import { animate } from "motion/react";
import {
  buildTypingTimeline,
  getCharOffsetAtTime,
  sanitizeStreamingMarkdown,
} from "../utils/streamingMarkdown";

// Brief settle window so the last revealed word finishes its fade/blur cleanly
const FINAL_SETTLE_MS = 220;

/**
 * Smoothly reveals `text` along a natural word-boundary timeline driven by
 * Motion's `animate()` engine.
 */
const useSmoothTyping = ({
  text,
  active,
  startedAt,
  onComplete,
  onProgress,
}) => {
  const timeline = useMemo(
    () => (active ? buildTypingTimeline(text) : null),
    [active, text],
  );

  const [state, setState] = useState(() => {
    if (!active || !timeline || !text) {
      return { charCount: text?.length ?? 0, settling: false };
    }
    const origin = startedAt ?? performance.now();
    const elapsed = Math.max(0, performance.now() - origin);
    return {
      charCount: getCharOffsetAtTime(timeline, elapsed),
      settling: false,
    };
  });

  const completedRef = useRef(false);
  const lastCountRef = useRef(state.charCount);
  const onCompleteRef = useRef(onComplete);
  const onProgressRef = useRef(onProgress);

  useEffect(() => {
    onCompleteRef.current = onComplete;
    onProgressRef.current = onProgress;
  });

  useEffect(() => {
    if (!active || !timeline || !text) {
      completedRef.current = false;
      return undefined;
    }

    completedRef.current = false;
    const origin = startedAt ?? performance.now();
    const elapsedAlready = Math.max(0, performance.now() - origin);
    const totalDuration = timeline.totalDuration;
    let settleTimer = null;

    if (elapsedAlready >= totalDuration) {
      lastCountRef.current = text.length;
      completedRef.current = true;
      settleTimer = window.setTimeout(() => {
        setState({ charCount: text.length, settling: false });
        onProgressRef.current?.();
        onCompleteRef.current?.();
      }, 0);
      return () => {
        if (settleTimer !== null) {
          window.clearTimeout(settleTimer);
        }
      };
    }

    const controls = animate(elapsedAlready, totalDuration, {
      duration: Math.max(0.05, (totalDuration - elapsedAlready) / 1000),
      ease: "linear",
      onUpdate: (latestElapsed) => {
        const nextCount = getCharOffsetAtTime(timeline, latestElapsed);
        if (nextCount !== lastCountRef.current) {
          lastCountRef.current = nextCount;
          setState({ charCount: nextCount, settling: false });
          onProgressRef.current?.();
        }
      },
      onComplete: () => {
        lastCountRef.current = text.length;
        setState({ charCount: text.length, settling: true });
        onProgressRef.current?.();

        settleTimer = window.setTimeout(() => {
          if (!completedRef.current) {
            completedRef.current = true;
            setState({ charCount: text.length, settling: false });
            onCompleteRef.current?.();
          }
        }, FINAL_SETTLE_MS);
      },
    });

    return () => {
      controls.stop();
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
      }
    };
  }, [active, timeline, text, startedAt]);

  if (!active || !text) {
    return { displayText: text || "", isTyping: false };
  }

  if (state.charCount >= text.length) {
    return { displayText: text, isTyping: state.settling };
  }

  return {
    displayText: sanitizeStreamingMarkdown(text.slice(0, state.charCount)),
    isTyping: true,
  };
};

export default useSmoothTyping;
