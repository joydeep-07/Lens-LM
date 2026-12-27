import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

const PILL_SPRING = {
  stiffness: 420,
  damping: 34,
  mass: 0.75,
};

const SegmentedControl = ({ options, value, onChange }) => {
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
      pillTop.set(activeBtn.offsetTop);
      pillHeight.set(activeBtn.offsetHeight);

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

  useLayoutEffect(() => {
    const valueChanged = prevValueRef.current !== value;
    prevValueRef.current = value;
    syncPill(valueChanged);
  }, [value, options, syncPill]);

  useEffect(() => {
    const el = tablistRef.current;
    if (!el || typeof ResizeObserver === "undefined") return undefined;

    const ro = new ResizeObserver(() => syncPill(false));
    ro.observe(el);
    buttonRefs.current.forEach((btn) => {
      if (btn) ro.observe(btn);
    });

    const handleResize = () => syncPill(false);
    window.addEventListener("resize", handleResize);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", handleResize);
    };
  }, [options, syncPill]);

  return (
    <div
      ref={tablistRef}
      role="tablist"
      className="relative inline-flex shrink-0 items-center gap-0.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]/60 p-0.5 backdrop-blur-md"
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
        const isActive = value === option;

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
            className={`relative z-10 cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium capitalize transition-colors duration-200 active:scale-[0.97] ${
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
  );
};

export default SegmentedControl;
