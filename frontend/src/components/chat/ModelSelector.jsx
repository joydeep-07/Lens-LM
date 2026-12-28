import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import LazyImage from "../LazyImage";

const DEFAULT_MODEL_META = {
  "Lens Mini": {
    short: "Mini",
    description: "Fast answers for quick lookups",
  },
  "Lens Pro": {
    short: "Pro",
    description: "Balanced reasoning & document depth",
  },
  "Lens Ultra": {
    short: "Ultra",
    description: "Maximum detail for complex analysis",
  },
};

const DEFAULT_MODELS = ["Lens Mini", "Lens Pro", "Lens Ultra"];

const ROW_HEIGHT = 60;
const ROW_GAP = 4; // matches gap-1
const SMOOTH_EASE = [0.22, 1, 0.36, 1];

/**
 * Top-left Lens LM brand + model selector dropdown with silky spring/bezier
 * open/close transitions and a single gliding hover indicator matching
 * StarterPrompts.
 */
export default function ModelSelector({
  selectedModel,
  onSelectModel,
  models = DEFAULT_MODELS,
  modelMeta = DEFAULT_MODEL_META,
}) {
  const [open, setOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [lastIndex, setLastIndex] = useState(0);
  const containerRef = useRef(null);

  const activeShortModel =
    modelMeta[selectedModel]?.short ||
    (selectedModel ? selectedModel.replace(/^Lens\s+/i, "") : "Mini");

  const activeHoverIndex = useMemo(() => {
    if (hoveredIndex === null) return null;
    return hoveredIndex >= 0 && hoveredIndex < models.length
      ? hoveredIndex
      : null;
  }, [hoveredIndex, models.length]);

  const indicatorY = lastIndex * (ROW_HEIGHT + ROW_GAP);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleRowEnter = (index) => {
    setHoveredIndex(index);
    setLastIndex(index);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setHoveredIndex(null);
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="flex h-[38px] cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-left transition-colors duration-150 hover:bg-[var(--bg-hover)]"
      >
        <LazyImage
          src="/logo.svg"
          alt="Lens LM Logo"
          width={22}
          height={22}
          priority
          className="h-[22px] w-[22px] shrink-0 object-contain md:hidden"
        />
        <span className="font-heading whitespace-nowrap text-[18px] font-light leading-none tracking-tight text-[var(--text-primary)] sm:text-[20px]">
          Lens L<span className="text-[13px] sm:text-[14px]">M</span>
        </span>
        <div className="flex items-center gap-1 leading-none">
          <span className="whitespace-nowrap text-[14px] font-normal leading-none text-[var(--text-muted)]">
            {activeShortModel}
          </span>
          <motion.span
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className="inline-flex shrink-0 items-center text-[var(--icon-muted)]"
          >
            <ChevronDown size={14} />
          </motion.span>
        </div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="model-selector-menu"
            initial={{ opacity: 0, y: -8, scale: 0.94, filter: "blur(4px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -6, scale: 0.95, filter: "blur(3px)" }}
            transition={{
              duration: 0.24,
              ease: SMOOTH_EASE,
            }}
            role="listbox"
            aria-label="Select AI model"
            style={{ boxShadow: "var(--shadow-popover)" }}
            className="absolute top-full left-0 z-50 mt-2 w-72 origin-top-left overflow-hidden rounded-xl border border-[var(--border-subtle)]/50 bg-[var(--bg-popover)] p-1.5 backdrop-blur-xl will-change-[transform,opacity,filter]"
          >
            <div className="px-3 pt-1.5 pb-1 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
              Model
            </div>

            <div
              className="relative flex flex-col gap-1"
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Single gliding hover highlight matching StarterPrompts */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  y: indicatorY,
                  opacity: activeHoverIndex !== null ? 1 : 0,
                }}
                transition={{
                  y: {
                    duration: activeHoverIndex !== null ? 0.24 : 0,
                    ease: SMOOTH_EASE,
                  },
                  opacity: { duration: 0.14, ease: "easeOut" },
                }}
                style={{ height: ROW_HEIGHT }}
                className="pointer-events-none absolute inset-x-0 top-0 rounded-xl bg-[var(--bg-hover)] will-change-transform"
              />

              {models.map((mod, index) => {
                const isSelected = mod === selectedModel;
                const meta = modelMeta[mod];
                return (
                  <button
                    key={mod}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => handleRowEnter(index)}
                    onFocus={() => handleRowEnter(index)}
                    onBlur={() => setHoveredIndex(null)}
                    onClick={() => {
                      onSelectModel?.(mod);
                      setHoveredIndex(null);
                      setOpen(false);
                    }}
                    className={`relative z-10 flex h-[60px] w-full cursor-pointer items-center justify-between gap-3 rounded-sm px-3 text-left transition-transform duration-150 ease-out active:scale-[0.99] ${
                      isSelected
                        ? "bg-[var(--chat-accent-soft)]/50 text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block text-[14px] font-medium leading-snug text-[var(--text-primary)]">
                        {mod}
                      </span>
                      {meta?.description && (
                        <p className="mt-0.5 truncate text-[12px] leading-snug text-[var(--text-muted)]">
                          {meta.description}
                        </p>
                      )}
                    </div>
                    {isSelected && (
                      <motion.span
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 460,
                          damping: 26,
                        }}
                        className="shrink-0 text-[var(--chat-accent)]"
                      >
                        <Check size={15} />
                      </motion.span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
