// src/ui/ChatInput.jsx
import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Check,
  Mic,
  MicOff,
  Paperclip,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import GlowInputShell from "../components/GlowInputShell";

const VOICE_STATE_META = {
  listening: {
    label: "Listening…",
    btnClass:
      "bg-[var(--google-red)] text-white ring-2 ring-[var(--google-red)]/35",
  },
  processing: {
    label: "Processing speech…",
    btnClass:
      "bg-[var(--chat-accent)] text-white ring-2 ring-[var(--chat-accent)]/35",
  },
  generating: {
    label: "Generating response…",
    btnClass:
      "bg-[var(--chat-accent)] text-white ring-2 ring-[var(--chat-accent)]/35",
  },
  speaking: {
    label: "Speaking…",
    btnClass:
      "bg-[var(--google-green)] text-white ring-2 ring-[var(--google-green)]/35",
  },
  resuming: {
    label: "Resuming listening…",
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
  onOpenUpload,
  enterToSend = true,
  voiceInputEnabled = true,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const containerRef = useRef(null);
  const textareaRef = useRef(null);

  const hasText = message.trim().length > 0;

  const radius = 7;
  const circumference = 2 * Math.PI * radius;
  const progressPercent = Math.min(Math.max(completedQuestions, 0), 10) / 10;
  const strokeDashoffset = circumference - progressPercent * circumference;

  // Auto-expand textarea cleanly while keeping resting height matched with Source input
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    if (!message) {
      el.style.height = "";
      return;
    }
    el.style.height = "auto";
    const nextHeight = Math.min(132, el.scrollHeight);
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
    if (event.nativeEvent.isComposing) return;

    if (enterToSend) {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        if (hasText && !isLoading) {
          handleSend();
        }
      }
    } else if (
      event.key === "Enter" &&
      (event.ctrlKey || event.metaKey)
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
      className="relative w-full px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-5"
    >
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
                    PDF, DOCX, TXT, CSV & code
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

      {/* Main Hero-styled Input Box */}
      <GlowInputShell
        as="form"
        onSubmit={handleSubmit}
        isHighlighted={isVoiceConversationActive || isListening}
        surfaceClassName="flex min-h-[112px] flex-col justify-between md:min-h-[126px]"
      >
        {/* Auto-expanding Textarea */}
        <textarea
          ref={textareaRef}
          rows={2}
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
                  : "Ask anything about your documents..."
          }
          aria-label="Message Lens LM"
          className="block w-full max-h-[132px] min-h-[64px] resize-none bg-transparent px-4 pt-3.5 pb-1.5 text-sm leading-relaxed text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] disabled:opacity-50 md:min-h-[76px] md:px-5 md:pt-4 md:pb-2 md:text-[15px]"
        />

        {/* Bottom Actions Row (matching Hero.jsx) */}
        <div className="flex h-[46px] shrink-0 items-center justify-between px-3 pb-3 md:h-[50px] md:px-4 md:pb-3.5">
          {/* Mobile: Attach icon opens the Sources panel directly */}
          <button
            type="button"
            onClick={() => onOpenUpload?.()}
            aria-label="Open sources panel"
            title="Sources"
            className="relative flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-light)] text-[var(--text-main)] transition-colors duration-200 hover:bg-[var(--bg-hover)] active:scale-95 md:hidden"
          >
            <Paperclip size={16} strokeWidth={1.9} />
            {filesCount > 0 && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[var(--chat-accent)] ring-2 ring-[var(--bg-main)]"
              />
            )}
          </button>

          {/* Desktop: Options icon toggles the files, model & depth popover */}
          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-label="Attach files and chat options"
            title="Add files, model & depth options"
            className={`relative hidden h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--text-main)] transition-colors duration-200 hover:bg-[var(--bg-hover)] active:scale-95 md:flex ${
              menuOpen ? "bg-[var(--bg-hover)]" : ""
            }`}
          >
            <SlidersHorizontal size={16} strokeWidth={1.9} />
            {filesCount > 0 && !menuOpen && (
              <span
                aria-hidden="true"
                className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[var(--chat-accent)] ring-2 ring-[var(--bg-main)]"
              />
            )}
          </button>

          {/* Right: Mic + Voice Conversation / Send Action Circle */}
          <div className="flex shrink-0 items-center gap-1.5 md:gap-2">
            {!isVoiceConversationActive && (
              <button
                type="button"
                disabled={!voiceInputEnabled}
                onClick={onToggleVoice}
                aria-label={
                  !voiceInputEnabled
                    ? "Voice input disabled in settings"
                    : isListening
                      ? "Stop voice input"
                      : "Voice input"
                }
                title={
                  !voiceInputEnabled
                    ? "Voice input is disabled in Voice Settings"
                    : isListening
                      ? "Stop listening"
                      : "Voice input"
                }
                className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-200 md:h-9 md:w-9 ${
                  !voiceInputEnabled
                    ? "cursor-not-allowed text-[var(--text-muted)] opacity-40"
                    : isListening
                      ? "cursor-pointer animate-pulse bg-[var(--google-red)]/15 text-[var(--google-red)]"
                      : "cursor-pointer text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-main)] active:scale-95"
                }`}
              >
                {isListening || !voiceInputEnabled ? (
                  <MicOff size={17} />
                ) : (
                  <Mic size={17} />
                )}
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
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--main)] shadow-md transition-all duration-150 hover:scale-105 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:scale-100 md:h-9 md:w-9"
              >
                <ArrowUp size={18} strokeWidth={2.2} />
              </motion.button>
            ) : (
              <motion.button
                key="voice-conversation-btn"
                type="button"
                disabled={!voiceInputEnabled && !isVoiceConversationActive}
                onClick={onToggleVoiceConversation || onToggleVoice}
                aria-pressed={isVoiceConversationActive}
                aria-label={
                  !voiceInputEnabled && !isVoiceConversationActive
                    ? "Voice input disabled in settings"
                    : isVoiceConversationActive
                      ? "End voice conversation"
                      : "Start voice conversation"
                }
                title={
                  !voiceInputEnabled && !isVoiceConversationActive
                    ? "Voice input is disabled in Voice Settings"
                    : isVoiceConversationActive
                      ? `${activeVoiceMeta?.label || "Active"} — Click to end`
                      : "Start hands-free voice conversation"
                }
                initial={{ scale: 0.85, opacity: 0.7 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.16 }}
                className={`relative flex h-8 w-8 items-center justify-center rounded-full shadow-md transition-all duration-200 md:h-9 md:w-9 ${
                  !voiceInputEnabled && !isVoiceConversationActive
                    ? "cursor-not-allowed bg-[var(--bg-hover)] text-[var(--text-muted)] opacity-45"
                    : isVoiceConversationActive && activeVoiceMeta
                      ? `cursor-pointer hover:scale-105 active:scale-95 ${activeVoiceMeta.btnClass}`
                      : isListening
                        ? "cursor-pointer bg-[var(--google-red)] text-white ring-2 ring-[var(--google-red)]/40 hover:scale-105 active:scale-95"
                        : "cursor-pointer bg-[var(--accent-primary)] text-[var(--main)] hover:scale-105 hover:opacity-90 active:scale-95"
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
        </div>
      </GlowInputShell>
    </div>
  );
};

export default ChatInput;
