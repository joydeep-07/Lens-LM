import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const PILL_SPRING = {
  stiffness: 420,
  damping: 34,
  mass: 0.75,
};

/**
 * Compact segmented toggle pill group positioned directly above the floating
 * input capsule on the empty chat screen. Combines tablist-relative Motion
 * springs (silky, interruptible slide on mode change) with instant `.jump()`
 * sync on ResizeObserver so panel dragging has zero lag or drift.
 */
export default function LevelTogglePills({
  options = ["High", "Medium", "Low"],
  value,
  onChange,
}) {
  const prefersReducedMotion = useReducedMotion();
  const tablistRef = useRef(null);
  const buttonRefs = useRef(new Map());
  const prevValueRef = useRef(value);
  const hasInitializedRef = useRef(false);

  const [ready, setReady] = useState(false);

  const targetX = useMotionValue(0);
  const targetWidth = useMotionValue(0);
  const springX = useSpring(targetX, PILL_SPRING);
  const springWidth = useSpring(targetWidth, PILL_SPRING);
  const pillTop = useMotionValue(0);
  const pillHeight = useMotionValue(0);

  const syncPill = useCallback(
    (shouldAnimate = false) => {
      const activeBtn = buttonRefs.current.get(value);
      if (!activeBtn) return;

      const nextX = activeBtn.offsetLeft;
      const nextWidth = activeBtn.offsetWidth;
      const nextTop = activeBtn.offsetTop;
      const nextHeight = activeBtn.offsetHeight;

      pillTop.set(nextTop);
      pillHeight.set(nextHeight);

      if (!shouldAnimate || !hasInitializedRef.current || prefersReducedMotion) {
        targetX.jump(nextX);
        targetWidth.jump(nextWidth);
        springX.jump(nextX);
        springWidth.jump(nextWidth);
      } else {
        targetX.set(nextX);
        targetWidth.set(nextWidth);
      }

      if (!hasInitializedRef.current) {
        hasInitializedRef.current = true;
        setReady(true);
      }
    },
    [value, prefersReducedMotion, targetX, targetWidth, springX, springWidth, pillTop, pillHeight],
  );

  // Smooth interruptible spring slide only when the selected mode changes
  useLayoutEffect(() => {
    const valueChanged = prevValueRef.current !== value;
    prevValueRef.current = value;
    syncPill(valueChanged);
  }, [value, options, syncPill]);

  // Instant lock (0ms lag, zero drift) whenever the panel or tablist resizes
  useEffect(() => {
    const el = tablistRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;

    const ro = new ResizeObserver(() => {
      syncPill(false);
    });
    ro.observe(el);
    buttonRefs.current.forEach((btn) => {
      if (btn) ro.observe(btn);
    });

    const handleWindowResize = () => syncPill(false);
    window.addEventListener("resize", handleWindowResize);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", handleWindowResize);
    };
  }, [options, syncPill]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 6 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="mb-2 flex justify-center px-3"
    >
      <div
        ref={tablistRef}
        role="tablist"
        aria-label="Response depth level"
        className="relative inline-flex items-center gap-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]/60 p-0.5 backdrop-blur-md"
      >
        <motion.span
          aria-hidden="true"
          style={{
            x: springX,
            width: springWidth,
            top: pillTop,
            height: pillHeight,
            opacity: ready ? 1 : 0,
          }}
          className="pointer-events-none absolute left-0 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-pill-active)] shadow-xs will-change-[transform,width]"
        />

        {options.map((option) => {
          const isActive = option === value;
          return (
            <button
              key={option}
              ref={(node) => {
                if (node) buttonRefs.current.set(option, node);
                else buttonRefs.current.delete(option);
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(option)}
              className={`relative z-10 cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-colors duration-200 active:scale-[0.97] ${
                isActive
                  ? "text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
    </motion.div>
  );
}
