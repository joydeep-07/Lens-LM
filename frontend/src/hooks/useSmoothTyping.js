import { useEffect, useMemo, useRef, useState } from "react";
import {
  buildTypingTimeline,
  getCharOffsetAtTime,
  sanitizeStreamingMarkdown,
} from "../utils/streamingMarkdown";

/**
 * Smoothly reveals `text` along a natural word-boundary timeline driven by
 * `requestAnimationFrame` and a shared `startedAt` timestamp so multiple
 * mounted layouts (desktop & mobile) stay in exact sync.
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

  const [charCount, setCharCount] = useState(() => {
    if (!active || !timeline || !text) return text?.length ?? 0;
    const origin = startedAt ?? performance.now();
    const elapsed = Math.max(0, performance.now() - origin);
    return getCharOffsetAtTime(timeline, elapsed);
  });

  const completedRef = useRef(false);
  const lastCountRef = useRef(charCount);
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
    let frameId = null;

    const tick = () => {
      const elapsed = Math.max(0, performance.now() - origin);
      const nextCount = getCharOffsetAtTime(timeline, elapsed);

      if (nextCount !== lastCountRef.current) {
        lastCountRef.current = nextCount;
        setCharCount(nextCount);
        onProgressRef.current?.();
      }

      if (elapsed >= timeline.totalDuration || nextCount >= text.length) {
        if (!completedRef.current) {
          completedRef.current = true;
          lastCountRef.current = text.length;
          setCharCount(text.length);
          onProgressRef.current?.();
          onCompleteRef.current?.();
        }
        return;
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [active, timeline, text, startedAt]);

  if (!active || !text) {
    return { displayText: text || "", isTyping: false };
  }

  if (charCount >= text.length) {
    return { displayText: text, isTyping: false };
  }

  return {
    displayText: sanitizeStreamingMarkdown(text.slice(0, charCount)),
    isTyping: true,
  };
};

export default useSmoothTyping;
