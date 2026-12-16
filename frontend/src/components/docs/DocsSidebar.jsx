import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  LifeBuoy,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  FileText,
  Sparkles,
  MessageSquare,
  Volume2,
  CircleCheckBig,
  User,
  ArrowDownToLine,
} from "lucide-react";
import { useRef } from "react";
import {
  DOC_SECTIONS,
  DOCUMENTATION_CATEGORIES,
  SUPPORT_TOPICS,
  PRIVACY_TOPICS,
} from "../../data/docsContent";
import StatusBadge from "../../ui/StatusBadge";

const SECTION_ICONS = {
  documentation: BookOpen,
  support: LifeBuoy,
  privacy: ShieldCheck,
};

const CATEGORY_ICONS = {
  "getting-started": Sparkles,
  "working-with-documents": FileText,
  "chat-and-ai": MessageSquare,
  "voice-features": Volume2,
  "custom-rules": CircleCheckBig,
  "account-and-settings": User,
};

const DocsSidebar = ({
  activeSection,
  activeTopicId,
  expandedCategories,
  onToggleCategory,
  onSelectSection,
  onSelectTopic,
  layoutIdPrefix = "desktop",
}) => {
  const scrollContainerRef = useRef(null);

  const handleScrollToBottom = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  const renderTopicButton = (sectionId, topic) => {
    const isActive = activeSection === sectionId && activeTopicId === topic.id;
    return (
      <button
        key={topic.id}
        type="button"
        onClick={() => onSelectTopic(sectionId, topic.id)}
        className={`relative z-10 flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
          isActive
            ? "font-medium text-[var(--text-main)]"
            : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/70 hover:text-[var(--text-main)]"
        }`}
      >
        {isActive && (
          <motion.span
            layoutId={`docsActiveTopicIndicator-${layoutIdPrefix}`}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className="absolute inset-0 -z-10 rounded-sm border border-[var(--border-light)]/20 bg-[var(--bg-secondary)]/50"
          />
        )}
        <span
          className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
            isActive ? "bg-[var(--google-blue)]" : "bg-[var(--text-muted)]/40"
          }`}
        />
        <span className="truncate">{topic.title}</span>
      </button>
    );
  };

  return (
    <aside className="flex h-[90vh] lg:h-full w-full flex-col gap-2 overflow-hidden bg-[var(--bg-main)] text-[var(--text-main)]">
      {/* Fixed Top Block */}
      <div className="shrink-0 rounded-lg px-2 py-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
          Guide
        </p>
        <h1 className="font-heading text-xl font-normal tracking-tight text-[var(--text-main)]">
          Documentation
        </h1>
      </div>

      {/* Scrollable Middle Area */}
      <nav
        ref={scrollContainerRef}
        aria-label="Documentation navigation"
        className="min-h-0 flex-1 space-y-5 overflow-y-auto overflow-x-hidden overscroll-contain border-y border-[var(--border-light)]/70 py-3 pr-0.5"
      >
        {/* Primary 3-Section Switcher */}
        <div className="space-y-1.5">
          <p className="px-2 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Sections
          </p>

          <div className="space-y-1">
            {DOC_SECTIONS.map((section) => {
              const Icon = SECTION_ICONS[section.id] || BookOpen;
              const isSelected = activeSection === section.id;

              return (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => onSelectSection(section.id)}
                  className={`relative flex w-full items-center justify-between gap-2.5 rounded-sm border px-3 py-2 text-left transition-colors ${
                    isSelected
                      ? "border-[var(--google-blue)]/10 bg-[var(--google-blue)]/10 text-[var(--text-main)]"
                      : "border-transparent text-[var(--text-secondary)] hover:border-[var(--border-light)]/40 hover:bg-[var(--bg-secondary)]/65 hover:text-[var(--text-main)]"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      size={15}
                      className={`shrink-0 ${
                        isSelected
                          ? "text-[var(--google-blue)]"
                          : "text-[var(--text-muted)]"
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold">
                        {section.label}
                      </div>
                      <div className="truncate text-[10px] text-[var(--text-muted)]">
                        {section.shortDesc}
                      </div>
                    </div>
                  </div>
                  <ChevronRight
                    size={13}
                    className={`shrink-0 transition-transform ${
                      isSelected
                        ? "translate-x-0.5 text-[var(--google-blue)]"
                        : "text-[var(--text-muted)]/60"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="border-t border-[var(--border-light)]/40" />

        {/* Section-Specific Tree */}
        {activeSection === "documentation" && (
          <div className="space-y-2">
            <p className="px-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Documentation Topics
            </p>

            <div className="space-y-1.5">
              {DOCUMENTATION_CATEGORIES.map((category) => {
                const isExpanded = Boolean(expandedCategories[category.id]);
                const CatIcon = CATEGORY_ICONS[category.id] || FileText;
                const hasActiveTopic = category.topics.some(
                  (t) => t.id === activeTopicId,
                );

                return (
                  <div key={category.id} className="space-y-0.5">
                    <button
                      type="button"
                      onClick={() => onToggleCategory(category.id)}
                      aria-expanded={isExpanded}
                      className={`flex w-full items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-left text-xs font-medium transition-colors ${
                        hasActiveTopic
                          ? "text-[var(--text-main)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-secondary)]/55 hover:text-[var(--text-main)]"
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <CatIcon
                          size={13}
                          className={`shrink-0 ${
                            hasActiveTopic
                              ? "text-[var(--google-blue)]"
                              : "text-[var(--text-muted)]"
                          }`}
                        />
                        <span className="truncate">{category.title}</span>
                      </span>
                      <ChevronDown
                        size={13}
                        className={`shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                          isExpanded ? "rotate-0" : "-rotate-90"
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.18, ease: "easeOut" }}
                          className="overflow-hidden"
                        >
                          <div className="ml-3 space-y-0.5 border-l border-[var(--border-light)]/45 py-0.5 pl-2">
                            {category.topics.map((topic) =>
                              renderTopicButton("documentation", topic),
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeSection === "support" && (
          <div className="space-y-1.5">
            <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Support &amp; Troubleshooting
            </p>
            <div className="space-y-0.5">
              {SUPPORT_TOPICS.map((topic) =>
                renderTopicButton("support", topic),
              )}
            </div>
          </div>
        )}

        {activeSection === "privacy" && (
          <div className="space-y-1.5">
            <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
              Privacy &amp; Data Handling
            </p>
            <div className="space-y-0.5">
              {PRIVACY_TOPICS.map((topic) =>
                renderTopicButton("privacy", topic),
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Fixed Bottom Block */}
      <div className="shrink-0 hidden md:flex rounded-lg p-1">
        <button
          type="button"
          onClick={handleScrollToBottom}
          className="flex w-full cursor-pointer items-center justify-between rounded-sm border border-[var(--border-light)]/30 bg-[var(--bg-secondary)]/30 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)]"
        >
          <div className="flex items-center gap-2">
            <img src="./logo.svg" className="w-5" alt="" />
            <span>Lens LM </span>
          </div>
          <StatusBadge />
        </button>
      </div>
    </aside>
  );
};

export default DocsSidebar;
