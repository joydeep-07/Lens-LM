import { motion } from "framer-motion";

/**
 * Compact segmented toggle pill group positioned directly above the floating
 * input capsule on the empty chat screen, mirroring PaulHere's ModeTogglePills.
 */
export default function LevelTogglePills({
  options = ["High", "Medium", "Low"],
  value,
  onChange,
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="mb-2 flex justify-center px-3"
    >
      <div
        role="tablist"
        aria-label="Response depth level"
        className="inline-flex items-center gap-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]/60 p-0.5 backdrop-blur-md"
      >
        {options.map((option) => {
          const isActive = option === value;
          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(option)}
              className={`relative cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors duration-200 ${
                isActive
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="lens-level-pill"
                  transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill-active)] shadow-xs"
                />
              )}
              <span className="relative z-10">{option}</span>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
