import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FileCode2,
  FileSpreadsheet,
  FileText,
  Search,
  Sparkles,
} from "lucide-react";

const ROW_HEIGHT = 44;
const ROW_GAP = 4;
const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const DEFAULT_SUGGESTIONS = [
  {
    id: "summarize",
    title: "Summarize",
    mobileTitle: "Summarize this document",
    description: "Get a clear overview of the uploaded file",
    icon: "summary",
  },
  {
    id: "simplify",
    title: "Explain in simple terms",
    mobileTitle: "Simplify the complex terms",
    description: "Break down dense or technical sections",
    icon: "explain",
  },
  {
    id: "find",
    title: "Find specific information",
    mobileTitle: "Find key details from source file",
    description: "Ask about any detail from the uploaded source",
    icon: "search",
  },
];

function PromptIcon({ icon }) {
  const iconProps = {
    size: 17,
    strokeWidth: 1.65,
    className: "shrink-0 text-[var(--icon-primary)] opacity-85",
  };

  switch (icon) {
    case "summary":
    case "docs":
      return <FileText {...iconProps} />;
    case "explain":
      return <Sparkles {...iconProps} />;
    case "code":
      return <FileCode2 {...iconProps} />;
    case "data":
      return <FileSpreadsheet {...iconProps} />;
    case "search":
    default:
      return <Search {...iconProps} />;
  }
}

export default function StarterPrompts({
  onSelectSuggestion,
  disabled = false,
  suggestions = DEFAULT_SUGGESTIONS,
}) {
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const activeIndex = useMemo(() => {
    if (disabled || hoveredIndex === null) return null;
    return hoveredIndex >= 0 && hoveredIndex < suggestions.length
      ? hoveredIndex
      : null;
  }, [disabled, hoveredIndex, suggestions.length]);

  const indicatorY =
    activeIndex !== null ? activeIndex * (ROW_HEIGHT + ROW_GAP) : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      className="mb-3 w-full px-3 sm:mb-3.5 sm:px-4"
    >
      <div
        className="relative flex flex-col gap-1"
        onMouseLeave={() => setHoveredIndex(null)}
      >
        {/* Single gliding hover highlight matching PaulHere */}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{
            y: indicatorY,
            opacity: activeIndex !== null ? 1 : 0,
          }}
          transition={{
            y: { duration: 0.24, ease: SMOOTH_EASE },
            opacity: { duration: 0.14, ease: "easeOut" },
          }}
          style={{ height: ROW_HEIGHT }}
          className="pointer-events-none absolute inset-x-0 top-0 rounded-sm bg-[var(--bg-hover)] will-change-transform"
        />

        {suggestions.map((item, index) => (
          <button
            key={item.id || item.title}
            type="button"
            disabled={disabled}
            onMouseEnter={() => setHoveredIndex(index)}
            onFocus={() => setHoveredIndex(index)}
            onBlur={() => setHoveredIndex(null)}
            onClick={() => onSelectSuggestion?.(item.title, item)}
            className="group relative z-10 flex h-[44px] w-full cursor-pointer items-center gap-3.5 rounded-xl px-3 text-left transition-transform duration-150 ease-out active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center">
              <PromptIcon icon={item.icon} />
            </span>
            <span className="min-w-0 flex-1 truncate text-[14.5px] font-normal tracking-[-0.005em] text-[var(--text-primary)] opacity-90 transition-opacity duration-150 group-hover:opacity-100 sm:text-[15px]">
              <span className="sm:hidden">{item.mobileTitle || item.title}</span>
              <span className="hidden sm:inline">{item.title}</span>
              {item.description && (
                <span className="ml-2 hidden text-[13px] font-normal text-[var(--text-muted)] md:inline">
                  {item.description}
                </span>
              )}
            </span>
          </button>
        ))}
      </div>
    </motion.div>
  );
}
