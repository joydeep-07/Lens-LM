// src/ui/ChatInput.jsx
import React, { useEffect, useRef } from "react";
import { Plus, Mic, ArrowUp, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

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
  models,
  levels,
  completedQuestions = 0,
  onOpenUpload,
}) => {
  const modelDropdownRef = useRef(null);
  const levelDropdownRef = useRef(null);

  const radius = 8;
  const circumference = 2 * Math.PI * radius;
  const progressPercent = Math.min(Math.max(completedQuestions, 0), 10) / 10;
  const strokeDashoffset = circumference - progressPercent * circumference;

  useEffect(() => {
    if (!isModelDropdownOpen && !isLevelDropdownOpen) return;

    const handlePointerDown = (event) => {
      const modelEl = modelDropdownRef.current;
      const levelEl = levelDropdownRef.current;

      // Ignore hidden duplicate instances (desktop vs mobile ChatInput)
      const isVisible =
        (modelEl && modelEl.getClientRects().length > 0) ||
        (levelEl && levelEl.getClientRects().length > 0);
      if (!isVisible) return;

      if (isModelDropdownOpen && modelEl && !modelEl.contains(event.target)) {
        setIsModelDropdownOpen(false);
      }
      if (isLevelDropdownOpen && levelEl && !levelEl.contains(event.target)) {
        setIsLevelDropdownOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsModelDropdownOpen(false);
        setIsLevelDropdownOpen(false);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    isModelDropdownOpen,
    isLevelDropdownOpen,
    setIsModelDropdownOpen,
    setIsLevelDropdownOpen,
  ]);

  return (
    <div className="bg-[var(--bg-main)] rounded-2xl z-10">
      <div className="relative flex w-full h-32 flex-col justify-between rounded-2xl border border-[var(--border-light)]/50 bg-[var(--bg-card)]/10 p-3 shadow-sm transition-all focus-within:border-[var(--accent-primary)]/30">
        {/* Textarea */}
        <textarea
          rows={2}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              handleSend();
            }
          }}
          placeholder="Ask anything"
          className="w-full resize-none bg-transparent px-1 py-1 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)]"
        />

        {/* Bottom Bar: Model Selector, Level Selector, Mic, Send */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-3">
            {/* Add / Attachment Button */}
            <button
              type="button"
              onClick={onOpenUpload}
              title="Add content"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)]"
            >
              <Plus size={16} strokeWidth={2} />
            </button>

            {/* Model Dropdown */}
            <div ref={modelDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsModelDropdownOpen(!isModelDropdownOpen);
                  setIsLevelDropdownOpen(false);
                }}
                aria-expanded={isModelDropdownOpen}
                className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-main)] hover:opacity-80"
              >
                <span>{selectedModel}</span>
                <ChevronDown size={14} className="text-[var(--text-muted)]" />
              </button>

              <AnimatePresence>
                {isModelDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 4 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute bottom-full left-0 mb-2 w-36 rounded-xl border border-[var(--border-light)] bg-[var(--bg-card)] p-1 shadow-lg z-20 origin-bottom-left"
                  >
                    {models.map((mod) => (
                      <button
                        type="button"
                        key={mod}
                        onClick={() => {
                          setSelectedModel(mod);
                          setIsModelDropdownOpen(false);
                        }}
                        className={`w-full rounded-lg px-3 py-1.5 text-left text-xs transition-colors ${
                          selectedModel === mod
                            ? "bg-[var(--bg-secondary)] text-[var(--text-main)] font-semibold"
                            : "text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)]"
                        }`}
                      >
                        {mod}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Level Selector with Partially Colored SVG Circle */}
            <div ref={levelDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsLevelDropdownOpen(!isLevelDropdownOpen);
                  setIsModelDropdownOpen(false);
                }}
                aria-expanded={isLevelDropdownOpen}
                className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-main)] hover:opacity-80"
              >
                <svg className="w-4 h-4 -rotate-90" viewBox="0 0 20 20">
                  <circle
                    cx="10"
                    cy="10"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="2.5"
                    fill="none"
                    className="text-[var(--text-muted)] opacity-30"
                  />
                  <circle
                    cx="10"
                    cy="10"
                    r={radius}
                    stroke="var(--google-green)"
                    strokeWidth="2.5"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="none"
                    style={{ transition: "stroke-dashoffset 0.35s ease" }}
                  />
                </svg>
                <span>{selectedLevel}</span>
              </button>

              <AnimatePresence>
                {isLevelDropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 4 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    className="absolute bottom-full left-0 mb-2 w-32 rounded-xl border border-[var(--border-light)] bg-[var(--bg-card)] p-1 shadow-lg z-20 origin-bottom-left"
                  >
                    {levels.map((lvl) => (
                      <button
                        type="button"
                        key={lvl}
                        onClick={() => {
                          setSelectedLevel(lvl);
                          setIsLevelDropdownOpen(false);
                        }}
                        className={`w-full rounded-lg px-3 py-1.5 text-left text-xs transition-colors ${
                          selectedLevel === lvl
                            ? "bg-[var(--bg-secondary)] text-[var(--text-main)] font-semibold"
                            : "text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)]"
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right Icons: Mic & Send */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              title="Voice input"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:text-[var(--text-main)]"
            >
              <Mic size={16} strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={handleSend}
              disabled={!message.trim() || isLoading}
              title="Send message"
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--text-main)] border border-[var(--border-light)] shadow-sm transition-all hover:bg-[var(--accent-primary)] hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp size={16} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInput;
