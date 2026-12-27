import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";

const SMOOTH_EASE = [0.22, 1, 0.36, 1];
const VIEWPORT_MARGIN = 12;
const MENU_OFFSET = 8;

/**
 * Reusable custom dropdown modeled directly after ModelSelector.jsx.
 * - Matches Lens LM typography, spacing, borders, gliding hover pill & spring animations.
 * - Renders via a portal with fixed viewport positioning so parent containers never clip it.
 * - Supports click-outside close, Escape (without closing parent modals), and arrow-key navigation.
 */
const SettingsDropdown = ({
  value,
  onChange,
  options = [],
  placeholder = "Select an option",
  label = "",
  ariaLabel,
  disabled = false,
  className = "",
  menuWidthClass = "min-w-[240px] max-w-[min(300px,calc(100vw-24px))]",
}) => {
  const [open, setOpen] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const [indicator, setIndicator] = useState({ y: 0, height: 42 });
  const [menuPosition, setMenuPosition] = useState(null);

  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const optionRefs = useRef([]);

  const selectedIndex = useMemo(
    () => options.findIndex((opt) => opt.value === value),
    [options, value],
  );
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const menuEl = menuRef.current;
    const menuWidth = Math.max(
      rect.width,
      Math.min(menuEl?.offsetWidth || 260, window.innerWidth - VIEWPORT_MARGIN * 2),
    );
    const estimatedHeight = menuEl?.offsetHeight || Math.min(options.length * 52 + 44, 320);

    let left = rect.right - menuWidth;
    if (left < VIEWPORT_MARGIN) left = rect.left;
    if (left + menuWidth > window.innerWidth - VIEWPORT_MARGIN) {
      left = Math.max(VIEWPORT_MARGIN, window.innerWidth - menuWidth - VIEWPORT_MARGIN);
    }

    const spaceBelow = window.innerHeight - rect.bottom - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - VIEWPORT_MARGIN;
    const openUpwards = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;

    const top = openUpwards
      ? Math.max(VIEWPORT_MARGIN, rect.top - estimatedHeight - MENU_OFFSET)
      : Math.min(
          window.innerHeight - VIEWPORT_MARGIN - Math.min(estimatedHeight, spaceBelow),
          rect.bottom + MENU_OFFSET,
        );

    const maxHeight = Math.max(
      120,
      openUpwards ? spaceAbove - MENU_OFFSET : spaceBelow - MENU_OFFSET,
    );

    setMenuPosition({
      top,
      left,
      width: menuWidth,
      maxHeight,
      origin: openUpwards ? "bottom right" : "top right",
      openUpwards,
    });
  }, [options.length]);

  useLayoutEffect(() => {
    if (!open) return;
    updateMenuPosition();
  }, [open, updateMenuPosition]);

  // Measure hovered option for smooth gliding highlight (supports single-line & multi-line options)
  const syncHighlight = useCallback((index) => {
    setHoveredIndex(index);
    const btn = optionRefs.current[index];
    if (btn) {
      setIndicator({
        y: btn.offsetTop,
        height: btn.offsetHeight,
      });
    }
  }, []);

  // Reposition on resize/scroll and close on outside click or Escape
  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event) => {
      const target = event.target;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
        triggerRef.current?.focus();
      } else if (event.key === "Tab") {
        setOpen(false);
      }
    };

    const handleViewportChange = () => {
      updateMenuPosition();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("resize", handleViewportChange);
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("resize", handleViewportChange);
      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open, updateMenuPosition]);

  // Focus selected or first option when opened via keyboard/click
  useEffect(() => {
    if (!open) return;
    const raf = requestAnimationFrame(() => {
      const startIndex = selectedIndex >= 0 ? selectedIndex : 0;
      const btn = optionRefs.current[startIndex];
      if (btn) {
        setIndicator({ y: btn.offsetTop, height: btn.offsetHeight });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [open, selectedIndex]);

  const handleSelect = (option) => {
    if (!option || option.disabled) return;
    onChange?.(option.value);
    setHoveredIndex(null);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (event) => {
    if (disabled) return;
    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowUp" ||
      event.key === "Enter" ||
      event.key === " "
    ) {
      event.preventDefault();
      if (!open) {
        setHoveredIndex(selectedIndex >= 0 ? selectedIndex : 0);
        setOpen(true);
      }
    }
  };

  const handleMenuKeyDown = (event) => {
    if (!options.length) return;
    const current = hoveredIndex ?? (selectedIndex >= 0 ? selectedIndex : 0);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = (current + 1) % options.length;
      syncHighlight(next);
      optionRefs.current[next]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const prev = (current - 1 + options.length) % options.length;
      syncHighlight(prev);
      optionRefs.current[prev]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      syncHighlight(0);
      optionRefs.current[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      const last = options.length - 1;
      syncHighlight(last);
      optionRefs.current[last]?.focus();
    }
  };

  return (
    <div className={`relative w-full sm:w-auto ${className}`}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || label || placeholder}
        onKeyDown={handleTriggerKeyDown}
        onClick={() => {
          if (disabled) return;
          setHoveredIndex(null);
          setOpen((prev) => !prev);
        }}
        className={`flex min-h-[38px] w-full min-w-[168px] cursor-pointer items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2 text-left text-[13px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--chat-accent)] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:min-w-[196px] ${
          open
            ? "border-[var(--border-strong)] bg-[var(--bg-hover)] text-[var(--text-primary)]"
            : "border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
        }`}
      >
        <span
          className={`truncate font-medium ${
            selectedOption ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
          }`}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 30 }}
          className="inline-flex shrink-0 text-[var(--icon-muted)]"
        >
          <ChevronDown size={14} />
        </motion.span>
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={menuRef}
                key="settings-dropdown-menu"
                initial={{
                  opacity: 0,
                  y: menuPosition?.openUpwards ? 8 : -8,
                  scale: 0.94,
                  filter: "blur(4px)",
                }}
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                exit={{
                  opacity: 0,
                  y: menuPosition?.openUpwards ? 6 : -6,
                  scale: 0.95,
                  filter: "blur(3px)",
                }}
                transition={{
                  duration: 0.24,
                  ease: SMOOTH_EASE,
                }}
                role="listbox"
                aria-label={ariaLabel || label || placeholder}
                onKeyDown={handleMenuKeyDown}
                style={{
                  position: "fixed",
                  top: menuPosition?.top ?? 0,
                  left: menuPosition?.left ?? 0,
                  width: menuPosition?.width ?? undefined,
                  maxHeight: menuPosition?.maxHeight ?? 320,
                  transformOrigin: menuPosition?.origin ?? "top right",
                  boxShadow: "var(--shadow-popover)",
                  zIndex: 1000,
                }}
                className={`overflow-y-auto rounded-xl border border-[var(--border-subtle)]/60 bg-[var(--bg-popover)] p-1.5 backdrop-blur-xl will-change-[transform,opacity,filter] ${menuWidthClass}`}
              >
                {label && (
                  <div className="px-3 pt-1.5 pb-1 text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                    {label}
                  </div>
                )}

                <div
                  className="relative flex flex-col gap-1"
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  {/* Single gliding hover highlight matching ModelSelector */}
                  <motion.div
                    aria-hidden="true"
                    initial={false}
                    animate={{
                      y: indicator.y,
                      height: indicator.height,
                      opacity: hoveredIndex !== null ? 1 : 0,
                    }}
                    transition={{
                      y: {
                        duration: hoveredIndex !== null ? 0.24 : 0,
                        ease: SMOOTH_EASE,
                      },
                      height: {
                        duration: hoveredIndex !== null ? 0.2 : 0,
                        ease: SMOOTH_EASE,
                      },
                      opacity: { duration: 0.14, ease: "easeOut" },
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 rounded-xl bg-[var(--bg-hover)] will-change-transform"
                  />

                  {options.map((opt, index) => {
                    const isSelected = opt.value === value;
                    return (
                      <button
                        key={String(opt.value)}
                        ref={(el) => {
                          optionRefs.current[index] = el;
                        }}
                        type="button"
                        role="option"
                        disabled={opt.disabled}
                        aria-selected={isSelected}
                        onMouseEnter={() => syncHighlight(index)}
                        onFocus={() => syncHighlight(index)}
                        onBlur={() => setHoveredIndex(null)}
                        onClick={() => handleSelect(opt)}
                        className={`relative z-10 flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-transform duration-150 ease-out active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 ${
                          isSelected
                            ? "bg-[var(--chat-accent-soft)]/50 text-[var(--text-primary)]"
                            : "text-[var(--text-secondary)]"
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="block truncate text-[13.5px] font-medium leading-snug text-[var(--text-primary)]">
                            {opt.label}
                          </span>
                          {opt.description && (
                            <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug text-[var(--text-muted)]">
                              {opt.description}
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
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
};

export default SettingsDropdown;
