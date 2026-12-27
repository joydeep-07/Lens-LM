import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  Check,
  Copy,
  Loader2,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import SmoothBotReply from "../SmoothBotReply";
import ThoughtLine from "../../ui/ThoughtLine";

const BOTTOM_THRESHOLD_PX = 48;

/**
 * Shared responsive conversation thread inspired by PaulHere's ChatThread.
 * Includes smart auto-scroll with manual upward-scroll lock, floating
 * scroll-to-bottom trigger, per-message copy state, ElevenLabs TTS controls,
 * and smooth typing fade-in actions.
 */
export default function ChatThread({
  messages,
  isLoading,
  typingMessageId,
  copiedIndex,
  speakingIndex,
  audioLoadingIndex,
  onCopy,
  onRegenerate,
  onListen,
  onTypingComplete,
}) {
  const [showScrollDown, setShowScrollDown] = useState(false);

  const scrollContainerRef = useRef(null);
  const contentRef = useRef(null);
  const shouldAutoScrollRef = useRef(true);
  const scrollRafRef = useRef(null);
  const programmaticScrollRef = useRef(false);
  const lastScrollTopRef = useRef(0);
  const touchStartYRef = useRef(null);

  const stopAutoScrollAnimation = useCallback(() => {
    if (scrollRafRef.current !== null) {
      cancelAnimationFrame(scrollRafRef.current);
      scrollRafRef.current = null;
    }
  }, []);

  const isNearBottom = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return true;
    return (
      el.scrollHeight - el.scrollTop - el.clientHeight <= BOTTOM_THRESHOLD_PX
    );
  }, []);

  const scheduleSmoothBottomChase = useCallback(() => {
    if (!shouldAutoScrollRef.current) return;
    if (scrollRafRef.current !== null) return;

    const step = () => {
      const el = scrollContainerRef.current;
      if (!el || !shouldAutoScrollRef.current) {
        scrollRafRef.current = null;
        return;
      }

      const target = Math.max(0, el.scrollHeight - el.clientHeight);
      const diff = target - el.scrollTop;

      if (diff <= 1) {
        programmaticScrollRef.current = true;
        el.scrollTop = target;
        lastScrollTopRef.current = el.scrollTop;
        scrollRafRef.current = null;
        return;
      }

      programmaticScrollRef.current = true;
      el.scrollTop += Math.max(1, diff * 0.28);
      lastScrollTopRef.current = el.scrollTop;
      scrollRafRef.current = requestAnimationFrame(step);
    };

    scrollRafRef.current = requestAnimationFrame(step);
  }, []);

  const scrollToBottomSmooth = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    shouldAutoScrollRef.current = true;
    setShowScrollDown(false);
    stopAutoScrollAnimation();
    programmaticScrollRef.current = true;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: "smooth",
    });
  }, [stopAutoScrollAnimation]);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const currentTop = el.scrollTop;
    const nearBottom = isNearBottom();

    if (nearBottom) {
      shouldAutoScrollRef.current = true;
      setShowScrollDown(false);
    } else {
      if (
        !programmaticScrollRef.current &&
        currentTop < lastScrollTopRef.current - 2
      ) {
        shouldAutoScrollRef.current = false;
        stopAutoScrollAnimation();
      }
      setShowScrollDown(!shouldAutoScrollRef.current && messages.length > 0);
    }

    programmaticScrollRef.current = false;
    lastScrollTopRef.current = currentTop;
  }, [isNearBottom, messages.length, stopAutoScrollAnimation]);

  const handleWheel = useCallback(
    (e) => {
      if (e.deltaY < 0) {
        const el = scrollContainerRef.current;
        if (el && el.scrollHeight > el.clientHeight) {
          shouldAutoScrollRef.current = false;
          stopAutoScrollAnimation();
        }
      }
    },
    [stopAutoScrollAnimation],
  );

  const handleTouchStart = useCallback((e) => {
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  }, []);

  const handleTouchMove = useCallback(
    (e) => {
      if (touchStartYRef.current === null) return;
      const currentY = e.touches[0]?.clientY;
      if (typeof currentY !== "number") return;

      if (currentY - touchStartYRef.current > 6) {
        const el = scrollContainerRef.current;
        if (el && el.scrollHeight > el.clientHeight) {
          shouldAutoScrollRef.current = false;
          stopAutoScrollAnimation();
        }
      }
    },
    [stopAutoScrollAnimation],
  );

  useEffect(() => {
    const contentEl = contentRef.current;
    if (!contentEl || typeof ResizeObserver === "undefined") return;

    const observer = new ResizeObserver(() => {
      if (shouldAutoScrollRef.current) {
        scheduleSmoothBottomChase();
      }
    });

    observer.observe(contentEl);
    return () => observer.disconnect();
  }, [messages.length, scheduleSmoothBottomChase]);

  useEffect(() => {
    if (messages.length > 0 || isLoading) {
      shouldAutoScrollRef.current = true;
      scheduleSmoothBottomChase();
    }
  }, [messages.length, isLoading, scheduleSmoothBottomChase]);

  useEffect(() => {
    return () => stopAutoScrollAnimation();
  }, [stopAutoScrollAnimation]);

  const lastAiIndex = (() => {
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i]?.sender === "bot") return i;
    }
    return -1;
  })();

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        onWheel={handleWheel}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        className="h-full overflow-x-hidden overflow-y-auto overscroll-contain touch-pan-y px-4 pt-3 pb-6 sm:px-6"
      >
        <div
          ref={contentRef}
          className="mx-auto flex w-full max-w-4xl flex-col gap-6 pb-2"
        >
          {messages.map((msg, index) => {
            const isUser = msg.sender === "user";
            const isTypingReply =
              !isUser && Boolean(msg.id) && msg.id === typingMessageId;
            const isLatestAi = !isUser && index === lastAiIndex;
            const isCopied = copiedIndex === index;
            const isSpeaking = speakingIndex === index;
            const isAudioLoading = audioLoadingIndex === index;

            return (
              <motion.div
                key={msg.id || `${msg.sender}-${index}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="flex flex-col"
              >
                {isUser ? (
                  <div className="flex justify-end">
                    <div className="max-w-[85%] rounded-3xl rounded-tr-md border border-[var(--border-subtle)] bg-[var(--bg-bubble-user)] px-4 py-2.5 text-[14.5px] leading-relaxed text-[var(--text-primary)] shadow-xs sm:max-w-[76%] sm:text-[15px]">
                      <p className="break-words [overflow-wrap:anywhere] whitespace-pre-wrap">
                        {msg.text}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <div className="mt-1 hidden shrink-0 sm:block">
                      <img
                        src="/logo.svg"
                        alt=""
                        aria-hidden="true"
                        className="h-5 w-5 object-contain"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div
                        className={
                          msg.isError
                            ? "text-[var(--google-red)]"
                            : "text-[var(--text-primary)]"
                        }
                      >
                        <SmoothBotReply
                          text={msg.text}
                          isActive={isTypingReply}
                          startedAt={msg.startedAt}
                          onComplete={() => onTypingComplete?.(msg.id)}
                          onProgress={scheduleSmoothBottomChase}
                        />
                      </div>

                      {/* Message Action Row (fades in smoothly after typing completes) */}
                      <div
                        aria-hidden={isTypingReply}
                        className={`-ml-1.5 mt-2 flex h-7 items-center gap-1 transition-all duration-300 ${
                          isTypingReply
                            ? "pointer-events-none translate-y-1 opacity-0 select-none"
                            : "pointer-events-auto translate-y-0 opacity-100"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onCopy?.(msg.text, index)}
                          tabIndex={isTypingReply ? -1 : 0}
                          aria-label="Copy response"
                          title={isCopied ? "Copied" : "Copy"}
                          className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
                        >
                          {isCopied ? (
                            <Check
                              size={14}
                              className="text-[var(--google-green)]"
                            />
                          ) : (
                            <Copy size={14} />
                          )}
                        </button>

                        {isLatestAi && (
                          <button
                            type="button"
                            onClick={onRegenerate}
                            tabIndex={isTypingReply ? -1 : 0}
                            aria-label="Regenerate response"
                            title="Regenerate"
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
                          >
                            <RotateCcw size={14} />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onListen?.(msg.text, index)}
                          tabIndex={isTypingReply ? -1 : 0}
                          aria-label={
                            isAudioLoading
                              ? "Generating audio"
                              : isSpeaking
                                ? "Stop reading"
                                : "Read aloud"
                          }
                          title={
                            isAudioLoading
                              ? "Generating audio..."
                              : isSpeaking
                                ? "Stop reading"
                                : "Listen"
                          }
                          className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg transition-colors hover:bg-[var(--bg-hover)] ${
                            isSpeaking || isAudioLoading
                              ? "text-[var(--chat-accent)]"
                              : "text-[var(--icon-muted)] hover:text-[var(--icon-primary)]"
                          }`}
                        >
                          {isAudioLoading ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : isSpeaking ? (
                            <VolumeX size={14} />
                          ) : (
                            <Volume2 size={14} />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}

          {/* Thinking Indicator (PaulHere bouncing dots + Lens LM ThoughtLine trace) */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-start gap-3 py-1"
            >
              <div className="mt-0.5 shrink-0">
                <img
                  src="/logo.svg"
                  alt=""
                  aria-hidden="true"
                  className="h-5 w-5 animate-pulse object-contain"
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-[13px] font-medium text-[var(--text-muted)]">
                  <span>Thinking</span>
                  <span className="inline-flex gap-1" aria-hidden="true">
                    <span
                      className="h-1.5 w-1.5 animate-bounce rounded-full"
                      style={{ backgroundColor: "var(--google-blue)" }}
                    />
                    <span
                      className="h-1.5 w-1.5 animate-bounce rounded-full"
                      style={{
                        backgroundColor: "var(--chat-accent)",
                        animationDelay: "150ms",
                      }}
                    />
                    <span
                      className="h-1.5 w-1.5 animate-bounce rounded-full"
                      style={{
                        backgroundColor: "var(--google-red)",
                        animationDelay: "300ms",
                      }}
                    />
                  </span>
                </div>

                <ThoughtLine
                  steps={[
                    "Reading the question",
                    "Searching your notes",
                    "Drafting an answer",
                  ]}
                  label="Processing sources…"
                  doneLabel="Thought for"
                  glyph="dot"
                  glyphColor="var(--chat-accent)"
                  color="var(--text-muted)"
                  fontSize={11}
                  breathPeriod={1.6}
                  breathDepth={0.5}
                  settleDuration={350}
                  settleBlur={2}
                  collapsible
                  collapseOnSettle
                  showTimer
                />
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Floating Scroll-to-Bottom Button */}
      {showScrollDown && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={scrollToBottomSmooth}
          aria-label="Scroll to bottom"
          title="Scroll to bottom"
          style={{ boxShadow: "var(--shadow-popover)" }}
          className="absolute bottom-3 left-1/2 z-20 flex h-9 w-9 -translate-x-1/2 cursor-pointer items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-popover)] text-[var(--icon-primary)] backdrop-blur-md transition-all hover:bg-[var(--bg-hover)] active:scale-95"
        >
          <ArrowDown size={15} />
        </motion.button>
      )}
    </div>
  );
}
