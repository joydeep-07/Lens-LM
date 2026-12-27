import React, { useEffect } from "react";
import { useReducedMotion } from "framer-motion";
import RenderText from "./RenderText";

const SmoothBotReply = React.memo(
  ({
    text,
    isActive,
    onComplete,
    onProgress,
    markdownRendering = true,
    codeSyntaxHighlighting = true,
  }) => {
    const prefersReducedMotion = useReducedMotion();
    const shouldAnimate = isActive && !prefersReducedMotion && Boolean(text);

    useEffect(() => {
      if (isActive && (!text || prefersReducedMotion)) {
        onComplete?.();
      }
    }, [isActive, text, prefersReducedMotion, onComplete]);

    return (
      <RenderText
        text={text}
        animateTypewriter={shouldAnimate}
        onTypewriterProgress={onProgress}
        onTypewriterComplete={onComplete}
        markdownRendering={markdownRendering}
        codeSyntaxHighlighting={codeSyntaxHighlighting}
      />
    );
  },
);

SmoothBotReply.displayName = "SmoothBotReply";

export default SmoothBotReply;
