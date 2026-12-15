import { useState, useMemo, useRef, useEffect } from "react";
import { Search, X, ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  getAllSearchableTopics,
  getTopicTextCorpus,
} from "../../data/docsContent";

const SECTION_BADGE_COLORS = {
  documentation: "text-[var(--google-blue)] border-[var(--google-blue)]/30 bg-[var(--google-blue)]/10",
  support: "text-[var(--google-yellow)] border-[var(--google-yellow)]/35 bg-[var(--google-yellow)]/10",
  privacy: "text-[var(--google-green)] border-[var(--google-green)]/30 bg-[var(--google-green)]/10",
};

const DocsSearch = ({ onSelectResult }) => {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const searchableIndex = useMemo(
    () =>
      getAllSearchableTopics().map((topic) => ({
        ...topic,
        corpus: getTopicTextCorpus(topic),
      })),
    [],
  );

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return [];

    const terms = trimmed.split(/\s+/).filter(Boolean);

    return searchableIndex
      .map((item) => {
        const titleLower = item.title.toLowerCase();
        const summaryLower = item.summary.toLowerCase();
        const keywordsLower = (item.keywords || []).join(" ").toLowerCase();

        const matchesAll = terms.every((term) => item.corpus.includes(term));
        if (!matchesAll) return null;

        let score = 0;
        if (titleLower.includes(trimmed)) score += 10;
        if (keywordsLower.includes(trimmed)) score += 5;
        if (summaryLower.includes(trimmed)) score += 3;
        score += terms.filter((t) => titleLower.includes(t)).length * 2;

        return { item, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((entry) => entry.item);
  }, [query, searchableIndex]);

  // Global keyboard shortcut: Ctrl/Cmd + K focuses search
  useEffect(() => {
    const handleGlobalKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => window.removeEventListener("keydown", handleGlobalKeyDown);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handlePick = (item) => {
    onSelectResult(item.sectionId, item.id);
    setQuery("");
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (event) => {
    if (!isOpen || results.length === 0) {
      if (event.key === "Escape") {
        setIsOpen(false);
        inputRef.current?.blur();
      }
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIdx((prev) => (prev - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const chosen = results[highlightedIdx];
      if (chosen) handlePick(chosen);
    } else if (event.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="flex items-center gap-2 rounded-xl border border-[var(--border-light)]/60 bg-[var(--bg-secondary)]/70 px-3 py-2 text-xs text-[var(--text-main)] transition-colors focus-within:border-[var(--google-blue)]/70">
        <Search size={14} className="shrink-0 text-[var(--text-muted)]" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlightedIdx(0);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search docs, support, privacy..."
          aria-label="Search documentation"
          className="w-full min-w-0 bg-transparent text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none"
        />
        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
            className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <X size={13} />
          </button>
        ) : (
          <kbd className="hidden sm:inline-flex shrink-0 whitespace-nowrap items-center rounded border border-[var(--border-light)]/60 bg-[var(--bg-main)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
            Ctrl K
          </kbd>
        )}
      </div>

      <AnimatePresence>
        {isOpen && query.trim() !== "" && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.14 }}
            className="absolute left-0 right-0 top-full z-40 mt-2 max-h-80 overflow-y-auto rounded-xl border border-[var(--border-light)]/70 bg-[var(--bg-main)] p-1.5 shadow-2xl"
          >
            {results.length === 0 ? (
              <div className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
                No matching topics found for &ldquo;{query.trim()}&rdquo;.
              </div>
            ) : (
              <ul role="listbox" className="space-y-1">
                {results.map((item, idx) => {
                  const isHighlighted = idx === highlightedIdx;
                  const badgeStyle =
                    SECTION_BADGE_COLORS[item.sectionId] ||
                    SECTION_BADGE_COLORS.documentation;

                  return (
                    <li key={`${item.sectionId}-${item.id}`}>
                      <button
                        type="button"
                        onMouseEnter={() => setHighlightedIdx(idx)}
                        onClick={() => handlePick(item)}
                        className={`flex w-full items-start justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                          isHighlighted
                            ? "bg-[var(--bg-secondary)] text-[var(--text-main)]"
                            : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/60"
                        }`}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider ${badgeStyle}`}
                            >
                              {item.sectionLabel}
                            </span>
                            {item.categoryTitle !== item.sectionLabel && (
                              <span className="text-[10px] text-[var(--text-muted)]">
                                {item.categoryTitle}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-semibold text-[var(--text-main)]">
                            {item.title}
                          </p>
                          <p className="line-clamp-1 text-[11px] text-[var(--text-muted)]">
                            {item.summary}
                          </p>
                        </div>
                        <ArrowUpRight
                          size={14}
                          className="mt-1 shrink-0 text-[var(--text-muted)]"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default DocsSearch;
