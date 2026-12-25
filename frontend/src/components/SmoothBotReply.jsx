import React, { useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import useSmoothTyping from "../hooks/useSmoothTyping";
import RenderText from "./RenderText";

const SmoothBotReply = React.memo(
  ({ text, isActive, startedAt, onComplete, onProgress }) => {
    const prefersReducedMotion = useReducedMotion();
    const shouldAnimate = isActive && !prefersReducedMotion && Boolean(text);

    useEffect(() => {
      if (isActive && (!text || prefersReducedMotion)) {
        onComplete?.();
      }
    }, [isActive, text, prefersReducedMotion, onComplete]);

    const { displayText, isTyping } = useSmoothTyping({
      text,
      active: shouldAnimate,
      startedAt,
      onComplete,
      onProgress,
    });

    return <RenderText text={displayText} isTyping={isTyping} />;
  },
);

SmoothBotReply.displayName = "SmoothBotReply";

export default SmoothBotReply;
