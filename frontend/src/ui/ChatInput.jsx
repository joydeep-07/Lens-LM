// src/ui/ChatInput.jsx
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  Mic,
  MicOff,
  Paperclip,
  Plus,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const VOICE_STATE_META = {
  listening: {
    label: "Listening…",
    dotClass: "bg-[var(--google-red)]",
    barClass: "bg-[var(--google-red)]",
    btnClass:
      "bg-[var(--google-red)] text-white ring-2 ring-[var(--google-red)]/35",
  },
  processing: {
    label: "Processing speech…",
    dotClass: "bg-[var(--google-yellow)]",
    barClass: "bg-[var(--google-yellow)]",
    btnClass:
      "bg-[var(--chat-accent)] text-white ring-2 ring-[var(--chat-accent)]/35",
  },
  generating: {
    label: "Generating response…",
    dotClass: "bg-[var(--chat-accent)]",
    barClass: "bg-[var(--chat-accent)]",
    btnClass:
      "bg-[var(--chat-accent)] text-white ring-2 ring-[var(--chat-accent)]/35",
  },
  speaking: {
    label: "Speaking…",
    dotClass: "bg-[var(--google-green)]",
    barClass: "bg-[var(--google-green)]",
    btnClass:
      "bg-[var(--google-green)] text-white ring-2 ring-[var(--google-green)]/35",
  },
  resuming: {
    label: "Resuming listening…",
    dotClass: "bg-[var(--chat-accent)]",
    barClass: "bg-[var(--chat-accent)]",
    btnClass:
      "bg-[var(--chat-accent)] text-white ring-2 ring-[var(--chat-accent)]/35",
  },
};

const VoiceWaveIcon = ({ animate = false, speaking = false }) => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 18 18"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <motion.line
      x1="5.25"
      y1="6.75"
      x2="5.25"
      y2="11.25"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      animate={
        animate
          ? speaking
            ? { y1: [7.2, 4.2, 7.2], y2: [10.8, 13.8, 10.8] }
            : { y1: [7.2, 5.2, 7.2], y2: [10.8, 12.8, 10.8] }
          : { y1: 6.75, y2: 11.25 }
      }
      transition={
        animate
          ? { duration: 0.72, repeat: Infinity, ease: "easeInOut" }
          : { duration: 0.15 }
      }
    />
    <motion.line
      x1="9"
      y1="3.75"
      x2="9"
      y2="14.25"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      animate={
        animate
          ? speaking
            ? { y1: [5.5, 2.75, 5.5], y2: [12.5, 15.25, 12.5] }
            : { y1: [5.5, 3.75, 5.5], y2: [12.5, 14.25, 12.5] }
          : { y1: 3.75, y2: 14.25 }
      }
      transition={
        animate
          ? {
              duration: 0.62,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.12,
            }
          : { duration: 0.15 }
      }
    />
    <motion.line
      x1="12.75"
      y1="6.75"
      x2="12.75"
      y2="11.25"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      animate={
        animate
          ? speaking
            ? { y1: [7.2, 4.2, 7.2], y2: [10.8, 13.8, 10.8] }
            : { y1: [7.2, 5.2, 7.2], y2: [10.8, 12.8, 10.8] }
          : { y1: 6.75, y2: 11.25 }
      }
      transition={
        animate
          ? {
              duration: 0.72,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.24,
            }
          : { duration: 0.15 }
      }
    />
  </svg>
);

const ChatInput = ({
  message,
  setMessage,
  handleSend,
  isLoading,
  selectedModel,
  setSelectedModel,
  selectedLevel,
  setSelectedLevel,
  isModelDropdownOpen,
  setIsModelDropdownOpen,
  isLevelDropdownOpen,
  setIsLevelDropdownOpen,
  models = ["Lens Mini", "Lens Pro", "Lens Ultra"],
  levels = ["High", "Medium", "Low"],
  completedQuestions = 0,
  filesCount = 0,
  isListening = false,
  onToggleVoice,
  voiceState = "idle",
  isVoiceConversationActive = false,
  onToggleVoiceConversation,
  onStopVoiceConversation,
  onOpenUpload,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const containerRef = useRef(null);
  const textareaRef = useRef(null);

  const hasText = message.trim().length > 0;

  const radius = 7;
  const circumference = 2 * Math.PI * radius;
  const progressPercent = Math.min(Math.max(completedQuestions, 0), 10) / 10;
  const strokeDashoffset = circumference - progressPercent * circumference;

  // Auto-expand textarea matching PaulHere's ChatInputCapsule
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(132, Math.max(24, el.scrollHeight));
    el.style.height = `${nextHeight}px`;
  }, [message]);

  // Close popover on outside click / Escape
  useEffect(() => {
    if (!menuOpen && !isModelDropdownOpen && !isLevelDropdownOpen) return;

    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
        setIsModelDropdownOpen?.(false);
        setIsLevelDropdownOpen?.(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setIsModelDropdownOpen?.(false);
        setIsLevelDropdownOpen?.(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    menuOpen,
    isModelDropdownOpen,
    isLevelDropdownOpen,
    setIsModelDropdownOpen,
    setIsLevelDropdownOpen,
  ]);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!hasText || isLoading) return;
    handleSend();
  };

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      if (hasText && !isLoading) {
        handleSend();
      }
    }
  };

  const toggleMenu = () => {
    setMenuOpen((prev) => {
      const next = !prev;
      if (!next) {
        setIsModelDropdownOpen?.(false);
        setIsLevelDropdownOpen?.(false);
      }
      return next;
    });
  };

  const activeVoiceMeta = isVoiceConversationActive
    ? VOICE_STATE_META[voiceState] || VOICE_STATE_META.listening
    : null;

  return (
    <div
      ref={containerRef}
      className="relative mx-auto w-full max-w-2xl px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-5"
    >
      {/* Hands-Free Voice Conversation Status Pill */}
      <AnimatePresence>
        {isVoiceConversationActive && activeVoiceMeta && (
          <motion.div
            key="voice-status-pill"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mb-2.5 flex justify-center"
          >
            <div
              role="status"
              aria-live="polite"
              style={{ boxShadow: "var(--shadow-popover)" }}
              className="inline-flex items-center gap-2.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-popover)] py-1.5 pr-1.5 pl-3.5 text-xs font-medium text-[var(--text-primary)] backdrop-blur-xl"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-70 ${activeVoiceMeta.dotClass}`}
                />
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${activeVoiceMeta.dotClass}`}
                />
              </span>
              <span className="whitespace-nowrap">{activeVoiceMeta.label}</span>
              <button
                type="button"
                onClick={() =>
                  (onStopVoiceConversation || onToggleVoiceConversation)?.()
                }
                aria-label="End voice conversation"
                title="End voice conversation"
                className="flex h-6 cursor-pointer items-center gap-1 rounded-full bg-[var(--bg-hover)] px-2 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--google-red)]/15 hover:text-[var(--google-red)]"
              >
                <X size={12} strokeWidth={2.2} />
                <span>End</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* `+` Quick Actions Popover (Upload, Model, Response Depth & Progress) */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            role="menu"
            aria-label="Chat tools and options"
            style={{ boxShadow: "var(--shadow-popover)" }}
            className="absolute bottom-full left-3 z-40 mb-2.5 w-[calc(100%-1.5rem)] max-w-xs overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] p-1.5 backdrop-blur-xl sm:left-4"
          >
            {/* Upload / Add Sources */}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setMenuOpen(false);
                onOpenUpload?.();
              }}
              className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[var(--bg-hover)]"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--chat-accent-soft)] text-[var(--chat-accent)]">
                  <Paperclip size={15} strokeWidth={1.9} />
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-medium text-[var(--text-primary)]">
                    Add source files
                  </div>
                  <p className="truncate text-[11px] text-[var(--text-muted)]">
                    PDF, DOCX, TXT, code & images
                  </p>
                </div>
              </div>
              {filesCount > 0 && (
                <span className="shrink-0 rounded-full bg-[var(--chat-accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--chat-accent)]">
                  {filesCount}
                </span>
              )}
            </button>

            <div className="my-1.5 border-t border-[var(--border-subtle)]" />

            {/* Model Switcher */}
            <div className="px-2.5 py-1 text-[10.5px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
              Model
            </div>
            <div className="grid grid-cols-1 gap-0.5">
              {models.map((mod) => {
                const isSelected = selectedModel === mod;
                return (
                  <button
                    key={mod}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setSelectedModel(mod);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-[12.5px] transition-colors ${
                      isSelected
                        ? "bg-[var(--chat-accent-soft)] font-medium text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Sparkles
                        size={13}
                        className={
                          isSelected
                            ? "text-[var(--chat-accent)]"
                            : "text-[var(--icon-muted)]"
                        }
                      />
                      <span>{mod}</span>
                    </span>
                    {isSelected && (
                      <Check size={14} className="text-[var(--chat-accent)]" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="my-1.5 border-t border-[var(--border-subtle)]" />

            {/* Level Selector with circular prompt progress ring */}
            <div className="flex items-center justify-between px-2.5 py-1">
              <span className="flex items-center gap-1.5 text-[10.5px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                <SlidersHorizontal size={11} />
                Depth Level
              </span>
              <span className="flex items-center gap-1.5 text-[10.5px] tabular-nums text-[var(--text-muted)]">
                <svg className="h-4 w-4 -rotate-90" viewBox="0 0 18 18">
                  <circle
                    cx="9"
                    cy="9"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="2.2"
                    fill="none"
                    className="text-[var(--text-muted)] opacity-30"
                  />
                  <circle
                    cx="9"
                    cy="9"
                    r={radius}
                    stroke="var(--google-green)"
                    strokeWidth="2.2"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="none"
                    style={{ transition: "stroke-dashoffset 0.35s ease" }}
                  />
                </svg>
                {completedQuestions}/10
              </span>
            </div>
            <div className="flex gap-1 px-1.5 pb-1">
              {levels.map((lvl) => {
                const isSelected = selectedLevel === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isSelected}
                    onClick={() => {
                      setSelectedLevel(lvl);
                      setMenuOpen(false);
                    }}
                    className={`flex-1 cursor-pointer rounded-xl py-1.5 text-center text-xs font-medium transition-colors ${
                      isSelected
                        ? "bg-[var(--chat-accent-soft)] text-[var(--text-primary)]"
                        : "text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Floating Pill Input Capsule */}
      <form
        onSubmit={handleSubmit}
        style={{
          borderRadius: "var(--radius-pill)",
          boxShadow: "var(--shadow-input)",
        }}
        className="flex min-h-[58px] items-end gap-2 border border-[var(--border-subtle)] bg-[var(--bg-input)] px-2.5 py-2 backdrop-blur-xl transition-colors duration-200 focus-within:border-[var(--border-strong)] sm:min-h-[60px] sm:px-3"
      >
        {/* Left `+` Action Button */}
        <button
          type="button"
          onClick={toggleMenu}
          aria-expanded={menuOpen}
          aria-label="Attach files and chat options"
          title="Add files, model & depth options"
          className={`relative flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--icon-primary)] transition-all duration-200 hover:bg-[var(--bg-hover)] active:scale-95 ${
            menuOpen ? "rotate-45 bg-[var(--bg-hover)]" : ""
          }`}
        >
          <Plus size={20} strokeWidth={1.85} />
          {filesCount > 0 && !menuOpen && (
            <span
              aria-hidden="true"
              className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[var(--chat-accent)] ring-2 ring-[var(--bg-input)]"
            />
          )}
        </button>

        {/* Auto-expanding Textarea */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={message}
          onChange={(event) => {
            const next = event.target.value;
            setMessage(next === "\n" ? "" : next);
          }}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder={
            isVoiceConversationActive
              ? activeVoiceMeta?.label || "Listening..."
              : isListening
                ? "Listening..."
                : isLoading
                  ? "Thinking..."
                  : "Ask anything about your files..."
          }
          aria-label="Message Lens LM"
          className="my-auto max-h-[132px] min-h-[24px] flex-1 resize-none bg-transparent py-2 text-[15px] leading-6 text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-50"
        />

        {/* Right: Mic + Voice Conversation / Send Action Circle */}
        <div className="flex shrink-0 items-center gap-1">
          {!isVoiceConversationActive && (
            <button
              type="button"
              onClick={onToggleVoice}
              aria-label={isListening ? "Stop voice input" : "Voice input"}
              title={isListening ? "Stop listening" : "Voice input"}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-colors duration-200 hover:bg-[var(--bg-hover)] active:scale-95 ${
                isListening
                  ? "animate-pulse bg-[var(--google-red)]/15 text-[var(--google-red)]"
                  : "text-[var(--icon-primary)] opacity-85 hover:opacity-100"
              }`}
            >
              {isListening ? <MicOff size={18} /> : <Mic size={18} />}
            </button>
          )}

          {hasText && !isVoiceConversationActive ? (
            <motion.button
              key="send-btn"
              type="submit"
              disabled={isLoading}
              initial={{ scale: 0.85, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.15 }}
              aria-label="Send message"
              title="Send message"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[var(--bg-send-btn)] text-[var(--text-send-btn)] shadow-sm transition-all duration-150 hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <ArrowUp size={18} strokeWidth={2.3} />
            </motion.button>
          ) : (
            <motion.button
              key="voice-conversation-btn"
              type="button"
              onClick={onToggleVoiceConversation || onToggleVoice}
              aria-pressed={isVoiceConversationActive}
              aria-label={
                isVoiceConversationActive
                  ? "End voice conversation"
                  : "Start voice conversation"
              }
              title={
                isVoiceConversationActive
                  ? `${activeVoiceMeta?.label || "Active"} — Click to end`
                  : "Start hands-free voice conversation"
              }
              initial={{ scale: 0.85, opacity: 0.7 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.16 }}
              className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full transition-all duration-200 active:scale-95 ${
                isVoiceConversationActive && activeVoiceMeta
                  ? activeVoiceMeta.btnClass
                  : isListening
                    ? "bg-[var(--google-red)] text-white ring-2 ring-[var(--google-red)]/40"
                    : "bg-[var(--bg-voice-btn)] text-[var(--text-voice-btn)] ring-1 ring-[var(--border-subtle)] hover:opacity-90"
              }`}
            >
              <VoiceWaveIcon
                animate={
                  isVoiceConversationActive &&
                  (voiceState === "listening" ||
                    voiceState === "speaking" ||
                    voiceState === "resuming" ||
                    voiceState === "processing" ||
                    voiceState === "generating")
                }
                speaking={voiceState === "speaking"}
              />
            </motion.button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ChatInput;
