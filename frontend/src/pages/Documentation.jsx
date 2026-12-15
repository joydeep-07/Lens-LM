import { useState, useEffect, useMemo, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  LifeBuoy,
  ShieldCheck,
  ArrowLeft,
} from "lucide-react";

import Navbar from "../layouts/Navbar";
import DocsSidebar from "../components/docs/DocsSidebar";
import DocsSearch from "../components/docs/DocsSearch";
import DocBlocks from "../components/docs/DocBlocks";
import {
  DOC_SECTIONS,
  DOCUMENTATION_CATEGORIES,
  SUPPORT_TOPICS,
  PRIVACY_TOPICS,
} from "../data/docsContent";
import DocsFooter from "../components/docs/DocsFooter";

const SECTION_META = {
  documentation: {
    label: "Documentation",
    icon: BookOpen,
    accentClass: "text-[var(--google-blue)]",
    pillClass:
      "border-[var(--google-blue)]/30 bg-[var(--google-blue)]/10 text-[var(--google-blue)]",
  },
  support: {
    label: "Support",
    icon: LifeBuoy,
    accentClass: "text-[var(--google-yellow)]",
    pillClass:
      "border-[var(--google-yellow)]/35 bg-[var(--google-yellow)]/10 text-[var(--google-yellow)]",
  },
  privacy: {
    label: "Privacy",
    icon: ShieldCheck,
    accentClass: "text-[var(--google-green)]",
    pillClass:
      "border-[var(--google-green)]/30 bg-[var(--google-green)]/10 text-[var(--google-green)]",
  },
};

// Flatten topics per section for lookup and Prev/Next pagination
const getSectionTopics = (sectionId) => {
  if (sectionId === "documentation") {
    return DOCUMENTATION_CATEGORIES.flatMap((cat) =>
      cat.topics.map((topic) => ({
        ...topic,
        categoryId: cat.id,
        categoryTitle: cat.title,
      })),
    );
  }
  if (sectionId === "support") {
    return SUPPORT_TOPICS.map((topic) => ({
      ...topic,
      categoryId: "support",
      categoryTitle: "Support",
    }));
  }
  if (sectionId === "privacy") {
    return PRIVACY_TOPICS.map((topic) => ({
      ...topic,
      categoryId: "privacy",
      categoryTitle: "Privacy",
    }));
  }
  return [];
};

const Documentation = () => {
  const { section: paramSection, topic: paramTopic } = useParams();
  const navigate = useNavigate();

  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Track which Documentation categories are expanded in the sidebar
  const [expandedCategories, setExpandedCategories] = useState(() =>
    DOCUMENTATION_CATEGORIES.reduce((acc, cat) => {
      acc[cat.id] = true;
      return acc;
    }, {}),
  );

  // Resolve valid section ID from URL params
  const activeSection = useMemo(() => {
    const normalized = String(paramSection || "").toLowerCase();
    return DOC_SECTIONS.some((s) => s.id === normalized)
      ? normalized
      : "documentation";
  }, [paramSection]);

  const sectionTopics = useMemo(
    () => getSectionTopics(activeSection),
    [activeSection],
  );

  // Resolve valid topic within the active section
  const activeTopicIndex = useMemo(() => {
    if (!paramTopic) return 0;
    const foundIdx = sectionTopics.findIndex((t) => t.id === paramTopic);
    return foundIdx >= 0 ? foundIdx : 0;
  }, [paramTopic, sectionTopics]);

  const activeTopic = sectionTopics[activeTopicIndex] || sectionTopics[0];
  const prevTopic =
    activeTopicIndex > 0 ? sectionTopics[activeTopicIndex - 1] : null;
  const nextTopic =
    activeTopicIndex < sectionTopics.length - 1
      ? sectionTopics[activeTopicIndex + 1]
      : null;

  // Handle hash scrolling or scroll-to-top on topic changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash?.slice(1);
    if (hash) {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [activeSection, activeTopic?.id]);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!isMobileNavOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setIsMobileNavOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileNavOpen]);

  const handleSelectSection = useCallback(
    (sectionId) => {
      const targetSection = DOC_SECTIONS.find((s) => s.id === sectionId);
      if (!targetSection) return;
      navigate(`/docs/${targetSection.id}/${targetSection.defaultTopic}`);
      setIsMobileNavOpen(false);
    },
    [navigate],
  );

  const handleSelectTopic = useCallback(
    (sectionId, topicId) => {
      if (sectionId === "documentation") {
        const parentCategory = DOCUMENTATION_CATEGORIES.find((cat) =>
          cat.topics.some((t) => t.id === topicId),
        );
        if (parentCategory) {
          setExpandedCategories((prev) => ({
            ...prev,
            [parentCategory.id]: true,
          }));
        }
      }
      navigate(`/docs/${sectionId}/${topicId}`);
      setIsMobileNavOpen(false);
    },
    [navigate],
  );

  const handleToggleCategory = useCallback((categoryId) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [categoryId]: !prev[categoryId],
    }));
  }, []);

  const activeMeta = SECTION_META[activeSection] || SECTION_META.documentation;
  const SectionIcon = activeMeta.icon;

  return (
    <div className="flex flex-col bg-[var(--bg-main)] text-[var(--text-main)]">
      {/* Shared Top Navbar */}
      <div className="border-b border-[var(--border-light)]/35 bg-[var(--bg-main)]/85 backdrop-blur-md sticky top-0 z-40">
        <Navbar showThemeToggleOnAuth={true} />
      </div>

      {/* Main 2-Column Documentation Workspace */}
      <div className="flex w-full flex-1 gap-8 px-4 pt-0 sm:px-6 md:px-12">
        {/* Desktop Left Navigation Sidebar — positioned directly below main header */}
        <aside className="hidden lg:block w-64 shrink-0">
          <div className="sticky top-[61px] max-h-[calc(100dvh-3.85rem)] overflow-y-auto pt-4 pb-6 pr-1">
            <DocsSidebar
              activeSection={activeSection}
              activeTopicId={activeTopic?.id}
              expandedCategories={expandedCategories}
              onToggleCategory={handleToggleCategory}
              onSelectSection={handleSelectSection}
              onSelectTopic={handleSelectTopic}
            />
          </div>
        </aside>

        {/* Main Article Content */}
        <main className="min-w-0 flex-1 pt-4">
          <div>
            <div
              key={`${activeSection}-${activeTopic?.id}`}
              
              className="w-full"
            >
              {/* Mobile Navigation Trigger & Quick Section Pills (<lg) */}
              <div className="mb-4 flex lg:hidden flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen(true)}
                  aria-label="Open documentation menu"
                  className="flex items-center gap-1.5 rounded-lg border border-[var(--border-light)]/60 bg-[var(--bg-secondary)]/60 px-2.5 py-1.5 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-secondary)] transition-colors"
                >
                  <Menu size={14} />
                  <span>Menu</span>
                </button>

                <div className="flex md:hidden items-center gap-1 rounded-lg border border-[var(--border-light)]/45 bg-[var(--bg-secondary)]/50 p-0.5">
                  {DOC_SECTIONS.map((sec) => {
                    const isActive = activeSection === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => handleSelectSection(sec.id)}
                        className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                          isActive
                            ? "bg-[var(--bg-main)] text-[var(--text-main)] shadow-xs"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                        }`}
                      >
                        {sec.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Breadcrumb & Search Row */}
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${activeMeta.pillClass}`}
                  >
                    <SectionIcon size={11} />
                    {activeMeta.label}
                  </span>
                  {activeTopic?.categoryTitle &&
                    activeTopic.categoryTitle !== activeMeta.label && (
                      <>
                        <span>/</span>
                        <span className="text-[var(--text-secondary)]">
                          {activeTopic.categoryTitle}
                        </span>
                      </>
                    )}
                  <span>/</span>
                  <span className="text-[var(--text-main)] font-medium">
                    {activeTopic?.title}
                  </span>
                </div>

                <div className="w-full sm:w-72 shrink-0">
                  <DocsSearch onSelectResult={handleSelectTopic} />
                </div>
              </div>

              {/* Article Header */}
              <header className="mb-6 border-b border-[var(--border-light)]/40 pb-5">
                <h1 className="font-heading text-2xl sm:text-4xl font-light tracking-tight text-[var(--text-main)]">
                  {activeTopic?.title}
                </h1>
                {activeTopic?.summary && (
                  <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                    {activeTopic.summary}
                  </p>
                )}
              </header>

              {/* Article Body */}
              <DocBlocks blocks={activeTopic?.blocks || []} />

              {/* Previous / Next Topic Footer Navigation */}
              {(prevTopic || nextTopic) && (
                <div className="mt-10 grid grid-cols-1 gap-3 border-t border-[var(--border-light)]/40 pt-6 sm:grid-cols-2">
                  {prevTopic ? (
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectTopic(activeSection, prevTopic.id)
                      }
                      className="group flex flex-col items-start rounded-xl border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/30 p-3.5 text-left transition-colors hover:border-[var(--google-blue)]/50 hover:bg-[var(--bg-secondary)]/70"
                    >
                      <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                        <ChevronLeft size={12} />
                        Previous
                      </span>
                      <span className="mt-1 text-xs sm:text-sm font-medium text-[var(--text-main)] group-hover:text-[var(--google-blue)] transition-colors">
                        {prevTopic.title}
                      </span>
                    </button>
                  ) : (
                    <div className="hidden sm:block" />
                  )}

                  {nextTopic && (
                    <button
                      type="button"
                      onClick={() =>
                        handleSelectTopic(activeSection, nextTopic.id)
                      }
                      className="group flex flex-col items-end rounded-xl border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/30 p-3.5 text-right transition-colors hover:border-[var(--google-blue)]/50 hover:bg-[var(--bg-secondary)]/70"
                    >
                      <span className="flex items-center gap-1 text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                        Next
                        <ChevronRight size={12} />
                      </span>
                      <span className="mt-1 text-xs sm:text-sm font-medium text-[var(--text-main)] group-hover:text-[var(--google-blue)] transition-colors">
                        {nextTopic.title}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
         <DocsFooter/>
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.55 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileNavOpen(false)}
              className="fixed inset-0 z-50 bg-black lg:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              aria-label="Mobile documentation navigation"
              className="fixed inset-y-0 left-0 z-50 flex w-72 border max-w-[85vw] flex-col border-r border-[var(--border-light)]/50 bg-[var(--bg-main)] shadow-2xl lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[var(--border-light)]/40 px-4 py-3">
                <span className="font-heading text-base font-light tracking-tight text-[var(--text-main)]">
                  Lens LM Docs
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen(false)}
                  aria-label="Close documentation menu"
                  className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)]"
                >
                  <X size={16} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-3.5">
                <DocsSidebar
                  activeSection={activeSection}
                  activeTopicId={activeTopic?.id}
                  expandedCategories={expandedCategories}
                  onToggleCategory={handleToggleCategory}
                  onSelectSection={handleSelectSection}
                  onSelectTopic={handleSelectTopic}
                  layoutIdPrefix="mobile"
                />
              </div>

              <div className="border-t border-[var(--border-light)]/40 p-3">
                <Link
                  to="/"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/60 px-3 py-2 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-secondary)] transition-colors"
                >
                  <ArrowLeft size={13} />
                  <span>Return to Lens LM</span>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Documentation;
