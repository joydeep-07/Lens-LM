import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Info,
  Lightbulb,
  AlertTriangle,
  FileText,
  Check,
  Copy,
  ChevronDown,
  ExternalLink,
  Hash,
} from "lucide-react";

// Format inline backtick code spans cleanly within documentation prose
const renderInlineText = (text) => {
  if (!text) return null;
  const parts = String(text).split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded border border-[var(--border-light)]/50 bg-[var(--bg-secondary)] px-1.5 py-0.5 font-mono text-[11px] text-[var(--text-main)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
};

const CALLOUT_STYLES = {
  info: {
    icon: Info,
    accent: "var(--google-blue)",
    border: "border-[var(--google-blue)]/30",
    bg: "bg-[var(--google-blue)]/[0.06]",
  },
  tip: {
    icon: Lightbulb,
    accent: "var(--google-green)",
    border: "border-[var(--google-green)]/30",
    bg: "bg-[var(--google-green)]/[0.06]",
  },
  warning: {
    icon: AlertTriangle,
    accent: "var(--google-yellow)",
    border: "border-[var(--google-yellow)]/35",
    bg: "bg-[var(--google-yellow)]/[0.06]",
  },
  note: {
    icon: FileText,
    accent: "var(--text-secondary)",
    border: "border-[var(--border-light)]/70",
    bg: "bg-[var(--bg-secondary)]/70",
  },
};

const DocCodeBlock = ({ language = "text", code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-lg border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/50 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-[var(--border-light)]/40 bg-[var(--bg-secondary)] px-3.5 py-2 text-[var(--text-muted)]">
        <span className="text-[10px] font-semibold uppercase tracking-wider">
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded px-2 py-0.5 text-[10px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-main)] hover:text-[var(--text-main)]"
          title="Copy code"
        >
          {copied ? (
            <>
              <Check size={12} className="text-[var(--google-green)]" />
              <span className="text-[var(--google-green)]">Copied</span>
            </>
          ) : (
            <>
              <Copy size={12} />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="overflow-x-auto p-3.5 leading-relaxed text-[var(--text-main)] whitespace-pre">
        <code>{code}</code>
      </pre>
    </div>
  );
};

const DocFaqList = ({ items }) => {
  const [openIndices, setOpenIndices] = useState(() => new Set([0]));

  const toggleIndex = (idx) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(idx)) {
        next.delete(idx);
      } else {
        next.add(idx);
      }
      return next;
    });
  };

  return (
    <div className="my-4 divide-y divide-[var(--border-light)]/40 overflow-hidden rounded-xl border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/30">
      {items.map((item, idx) => {
        const isOpen = openIndices.has(idx);
        return (
          <div key={idx} className="transition-colors">
            <button
              type="button"
              onClick={() => toggleIndex(idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-4 py-3.5 text-left text-xs sm:text-sm font-medium text-[var(--text-main)] transition-colors hover:bg-[var(--bg-secondary)]/70"
            >
              <span>{item.q}</span>
              <ChevronDown
                size={15}
                className={`shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-[var(--google-blue)]" : ""
                }`}
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-[var(--border-light)]/25 px-4 py-3 text-xs sm:text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {renderInlineText(item.a)}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
};

const DocBlocks = ({ blocks = [] }) => {
  const [copiedAnchor, setCopiedAnchor] = useState(null);

  const handleAnchorClick = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (typeof window !== "undefined") {
      const url = `${window.location.pathname}#${id}`;
      window.history.replaceState(null, "", url);
    }
    setCopiedAnchor(id);
    setTimeout(() => setCopiedAnchor(null), 1200);
  };

  return (
    <div className="space-y-4">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "heading": {
            const Tag = block.level === 3 ? "h3" : "h2";
            const sizeClass =
              block.level === 3
                ? "mt-6 mb-2 text-sm sm:text-base font-semibold text-[var(--text-main)]"
                : "mt-8 mb-3 pt-2 border-t border-[var(--border-light)]/30 text-lg sm:text-xl font-heading font-light tracking-tight text-[var(--text-main)]";
            return (
              <Tag
                key={index}
                id={block.id}
                className={`group scroll-mt-24 flex items-center gap-2 ${sizeClass}`}
              >
                <span>{block.text}</span>
                {block.id && (
                  <button
                    type="button"
                    onClick={() => handleAnchorClick(block.id)}
                    aria-label={`Link to ${block.text}`}
                    title={copiedAnchor === block.id ? "Link updated" : "Jump to section"}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity text-[var(--text-muted)] hover:text-[var(--google-blue)]"
                  >
                    <Hash size={14} />
                  </button>
                )}
              </Tag>
            );
          }

          case "paragraph":
            return (
              <p
                key={index}
                className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]"
              >
                {renderInlineText(block.text)}
              </p>
            );

          case "list":
            return (
              <ul
                key={index}
                className="my-3 space-y-2 pl-4 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)] list-disc marker:text-[var(--google-blue)]"
              >
                {block.items.map((item, idx) => (
                  <li key={idx} className="pl-1">
                    {renderInlineText(item)}
                  </li>
                ))}
              </ul>
            );

          case "steps":
            return (
              <ol key={index} className="my-4 space-y-3">
                {block.items.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex gap-3.5 rounded-xl border border-[var(--border-light)]/45 bg-[var(--bg-secondary)]/35 p-3.5 sm:p-4"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--border-light)] bg-[var(--bg-main)] font-mono text-[11px] font-semibold text-[var(--google-blue)]">
                      {idx + 1}
                    </span>
                    <div className="min-w-0 space-y-1">
                      <h4 className="text-xs sm:text-sm font-semibold text-[var(--text-main)]">
                        {step.title}
                      </h4>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-[var(--text-secondary)]">
                        {renderInlineText(step.description)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            );

          case "callout": {
            const style = CALLOUT_STYLES[block.variant] || CALLOUT_STYLES.info;
            const Icon = style.icon;
            return (
              <div
                key={index}
                className={`my-4 flex items-start gap-3 rounded-xl border p-3.5 sm:p-4 ${style.border} ${style.bg}`}
              >
                <Icon
                  size={16}
                  style={{ color: style.accent }}
                  className="mt-0.5 shrink-0"
                />
                <div className="min-w-0 space-y-1">
                  {block.title && (
                    <p className="text-xs sm:text-[13px] font-semibold text-[var(--text-main)]">
                      {block.title}
                    </p>
                  )}
                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {renderInlineText(block.text)}
                  </p>
                </div>
              </div>
            );
          }

          case "table":
            return (
              <div
                key={index}
                className="my-4 w-full overflow-x-auto rounded-xl border border-[var(--border-light)]/45"
              >
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-light)]/45 bg-[var(--bg-secondary)]/80">
                      {block.headers.map((header, hIdx) => (
                        <th
                          key={hIdx}
                          className="px-3.5 py-2.5 font-semibold text-[var(--text-main)] whitespace-nowrap"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-light)]/30">
                    {block.rows.map((row, rIdx) => (
                      <tr
                        key={rIdx}
                        className="transition-colors hover:bg-[var(--bg-secondary)]/35"
                      >
                        {row.map((cell, cIdx) => (
                          <td
                            key={cIdx}
                            className={`px-3.5 py-2.5 align-top leading-relaxed ${
                              cIdx === 0
                                ? "font-medium text-[var(--text-main)]"
                                : "text-[var(--text-secondary)]"
                            }`}
                          >
                            {renderInlineText(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );

          case "code":
            return (
              <DocCodeBlock
                key={index}
                language={block.language}
                code={block.code}
              />
            );

          case "faq":
            return <DocFaqList key={index} items={block.items || []} />;

          case "links":
            return (
              <div key={index} className="my-4 grid grid-cols-1 gap-2.5">
                {block.items.map((item, lIdx) => (
                  <a
                    key={lIdx}
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/40 p-3.5 transition-colors hover:border-[var(--google-blue)]/50 hover:bg-[var(--bg-secondary)]/80"
                  >
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-medium text-[var(--text-main)] group-hover:text-[var(--google-blue)] transition-colors">
                        {item.label}
                      </p>
                      {item.description && (
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          {item.description}
                        </p>
                      )}
                    </div>
                    <ExternalLink
                      size={14}
                      className="shrink-0 text-[var(--text-muted)] group-hover:text-[var(--google-blue)] transition-colors"
                    />
                  </a>
                ))}
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
};

export default DocBlocks;
