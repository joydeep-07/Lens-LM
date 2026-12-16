import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowLeft } from "lucide-react";
import DocsSidebar from "./DocsSidebar";
import { DOC_SECTIONS, DOCUMENTATION_CATEGORIES } from "../../data/docsContent";

const getInitialExpandedCategories = () =>
  DOCUMENTATION_CATEGORIES.reduce((acc, cat) => {
    acc[cat.id] = true;
    return acc;
  }, {});

const MobileDocsDrawer = ({
  isOpen,
  onClose,
  activeSection: controlledSection,
  activeTopicId: controlledTopicId,
  expandedCategories: controlledExpandedCategories,
  onToggleCategory: controlledToggleCategory,
  onSelectSection: controlledSelectSection,
  onSelectTopic: controlledSelectTopic,
  layoutIdPrefix = "mobile",
}) => {
  const navigate = useNavigate();

  const [internalExpandedCategories, setInternalExpandedCategories] = useState(
    getInitialExpandedCategories,
  );

  const activeSection = controlledSection || "documentation";
  const activeTopicId = controlledTopicId ?? null;
  const expandedCategories =
    controlledExpandedCategories ?? internalExpandedCategories;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const handleToggleCategory = useCallback(
    (categoryId) => {
      if (controlledToggleCategory) {
        controlledToggleCategory(categoryId);
        return;
      }
      setInternalExpandedCategories((prev) => ({
        ...prev,
        [categoryId]: !prev[categoryId],
      }));
    },
    [controlledToggleCategory],
  );

  const handleSelectSection = useCallback(
    (sectionId) => {
      if (controlledSelectSection) {
        controlledSelectSection(sectionId);
        return;
      }
      const targetSection = DOC_SECTIONS.find((s) => s.id === sectionId);
      if (!targetSection) return;
      navigate(`/docs/${targetSection.id}/${targetSection.defaultTopic}`);
      onClose?.();
    },
    [controlledSelectSection, navigate, onClose],
  );

  const handleSelectTopic = useCallback(
    (sectionId, topicId) => {
      if (controlledSelectTopic) {
        controlledSelectTopic(sectionId, topicId);
        return;
      }
      if (sectionId === "documentation") {
        const parentCategory = DOCUMENTATION_CATEGORIES.find((cat) =>
          cat.topics.some((t) => t.id === topicId),
        );
        if (parentCategory) {
          setInternalExpandedCategories((prev) => ({
            ...prev,
            [parentCategory.id]: true,
          }));
        }
      }
      navigate(`/docs/${sectionId}/${topicId}`);
      onClose?.();
    },
    [controlledSelectTopic, navigate, onClose],
  );

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.55 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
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
            <div className="flex-1 overflow-y-auto p-3.5">
              <DocsSidebar
                activeSection={activeSection}
                activeTopicId={activeTopicId}
                expandedCategories={expandedCategories}
                onToggleCategory={handleToggleCategory}
                onSelectSection={handleSelectSection}
                onSelectTopic={handleSelectTopic}
                layoutIdPrefix={layoutIdPrefix}
              />
            </div>

            <div className="border-t border-[var(--border-light)]/40 p-3">
              <Link
                to="/"
                onClick={onClose}
                className="flex w-full items-center justify-center gap-2 rounded-sm border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/60 px-3 py-4 text-xs font-medium text-[var(--text-main)] hover:bg-[var(--bg-secondary)] transition-colors"
              >
                <img src="./logo.svg" className="w-4" alt="" />
                <span>Return to Lens LM</span>
              </Link>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default MobileDocsDrawer;
