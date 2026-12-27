import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

const STATUS_META = {
  listening: {
    label: "Listening…",
    gradient:
      "conic-gradient(from 0deg, var(--google-red), #ff7b72, #ff3b30, var(--google-red))",
    glow: "0 0 10px -1px var(--google-red)",
    spinDuration: 2,
  },
  processing: {
    label: "Processing speech…",
    gradient:
      "conic-gradient(from 0deg, var(--google-yellow), #ffd60a, #f9ab00, var(--google-yellow))",
    glow: "0 0 10px -1px var(--google-yellow)",
    spinDuration: 1.2,
  },
  generating: {
    label: "Generating response…",
    gradient:
      "conic-gradient(from 0deg, var(--chat-accent), #8ab4f8, #a78bfa, var(--chat-accent))",
    glow: "0 0 10px -1px var(--chat-accent)",
    spinDuration: 1.4,
  },
  speaking: {
    label: "Speaking…",
    gradient:
      "conic-gradient(from 0deg, var(--google-green), #34d399, #4285f4, var(--google-green))",
    glow: "0 0 10px -1px var(--google-green)",
    spinDuration: 2.2,
  },
  resuming: {
    label: "Resuming listening…",
    gradient:
      "conic-gradient(from 0deg, var(--chat-accent), var(--google-red), var(--chat-accent))",
    glow: "0 0 10px -1px var(--chat-accent)",
    spinDuration: 1.8,
  },
};

/**
 * Floating status popup positioned directly above the center of the input
 * field without shifting the chat input or thread layout.
 */
export default function VoiceStatusPopup({
  isActive = false,
  voiceState = "idle",
  onEnd,
}) {
  const meta = STATUS_META[voiceState] || STATUS_META.listening;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-full z-50 mb-2 flex justify-center px-3">
      <AnimatePresence>
        {isActive && (
          <motion.div
            key="voice-status-popup"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto inline-flex items-center gap-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]/60 p-0.5 backdrop-blur-md"
          >
            {/* Status orb + label matched to tab pill padding */}
            <div className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-[12px] font-medium text-[var(--text-primary)]">
              <div
                className="relative h-4 w-4 shrink-0 overflow-hidden rounded-full"
                style={{ boxShadow: meta.glow }}
                aria-hidden="true"
              >
                <motion.div
                  className="absolute -inset-1/2"
                  style={{ background: meta.gradient }}
                  animate={{ rotate: 360 }}
                  transition={{
                    repeat: Infinity,
                    duration: meta.spinDuration,
                    ease: "linear",
                  }}
                />
                {/* Subtle glossy highlight for a 3D ball look */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.12) 35%, rgba(0,0,0,0.22) 100%)",
                  }}
                />
              </div>
              <span className="whitespace-nowrap">{meta.label}</span>
            </div>

            {/* End button styled to mirror the active pill inside LevelTogglePills */}
            <button
              type="button"
              onClick={onEnd}
              aria-label="End voice conversation"
              title="End voice conversation"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill-active)] px-3 py-1 text-[12px] font-medium text-[var(--text-muted)] shadow-xs transition-colors duration-200 hover:text-[var(--google-red)]"
            >
              <X size={12} strokeWidth={2.2} />
              <span>End</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
