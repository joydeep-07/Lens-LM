import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";

const MAX_VH = 92;
const DURATION = 0.28;
const EASE_IN_OUT = "power2.inOut";

const BottomDrawer = ({
  isOpen,
  onOpenChange,
  onClose,
  title,
  ariaLabel = "Bottom drawer",
  maxHeightVh = MAX_VH,
  closeOnBackdrop = true,
  closeOnEscape = true,
  className = "",
  bodyClassName = "",
  children,
}) => {
  const [isMounted, setIsMounted] = useState(isOpen);

  const backdropRef = useRef(null);
  const sheetRef = useRef(null);
  const scrollWrapperRef = useRef(null);
  const contentRef = useRef(null);
  const isClosingRef = useRef(false);
  const lastHeightRef = useRef(null);
  const hasEnteredRef = useRef(false);

  const getClampedHeightPx = useCallback(() => {
    if (!contentRef.current || typeof window === "undefined") return null;
    const rawHeight = contentRef.current.scrollHeight;
    if (rawHeight <= 0) return null;
    const maxPx = window.innerHeight * (maxHeightVh / 100);
    return Math.min(rawHeight, maxPx);
  }, [maxHeightVh]);

  const handleRequestClose = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    hasEnteredRef.current = false;

    const finishClose = () => {
      isClosingRef.current = false;
      lastHeightRef.current = null;
      setIsMounted(false);
      if (typeof onClose === "function") {
        onClose();
      }
      if (typeof onOpenChange === "function") {
        onOpenChange(false);
      }
    };

    const tl = gsap.timeline({
      onComplete: finishClose,
    });

    if (sheetRef.current) {
      tl.to(
        sheetRef.current,
        {
          yPercent: 100,
          duration: DURATION,
          ease: EASE_IN_OUT,
          force3D: true,
          clearProps: "willChange",
        },
        0,
      );
    }

    if (backdropRef.current) {
      tl.to(
        backdropRef.current,
        {
          opacity: 0,
          duration: DURATION,
          ease: EASE_IN_OUT,
          clearProps: "willChange",
        },
        0,
      );
    }

    if (!sheetRef.current && !backdropRef.current) {
      finishClose();
    }
  }, [onClose, onOpenChange]);

  // Mount when opening; run close tween when parent sets isOpen to false
  useEffect(() => {
    if (isOpen) {
      isClosingRef.current = false;
      setIsMounted(true);
    } else if (isMounted && !isClosingRef.current) {
      handleRequestClose();
    }
  }, [isOpen, isMounted, handleRequestClose]);

  // Set exact initial height & off-screen position synchronously before first paint
  useLayoutEffect(() => {
    if (!isMounted || !isOpen || hasEnteredRef.current) return;
    hasEnteredRef.current = true;

    if (scrollWrapperRef.current) {
      const initialPx = getClampedHeightPx();
      if (initialPx !== null) {
        gsap.set(scrollWrapperRef.current, { height: initialPx });
        lastHeightRef.current = initialPx;
      }
    }

    if (sheetRef.current) {
      gsap.set(sheetRef.current, { yPercent: 100, force3D: true });
      gsap.to(sheetRef.current, {
        yPercent: 0,
        duration: DURATION,
        ease: EASE_IN_OUT,
        force3D: true,
        overwrite: "auto",
      });
    }

    if (backdropRef.current) {
      gsap.set(backdropRef.current, { opacity: 0 });
      gsap.to(backdropRef.current, {
        opacity: 1,
        duration: DURATION,
        ease: EASE_IN_OUT,
        overwrite: "auto",
      });
    }
  }, [isMounted, isOpen, getClampedHeightPx]);

  // Smoothly animate height with power2.inOut after initial entry when inner content changes
  useEffect(() => {
    if (!isMounted || !scrollWrapperRef.current || !contentRef.current) return;

    let rafId = null;

    const animateToCurrentHeight = () => {
      if (!hasEnteredRef.current || isClosingRef.current) return;
      const nextPx = getClampedHeightPx();
      if (nextPx === null || !scrollWrapperRef.current) return;

      if (lastHeightRef.current === null) {
        gsap.set(scrollWrapperRef.current, { height: nextPx });
        lastHeightRef.current = nextPx;
        return;
      }

      if (Math.abs(nextPx - lastHeightRef.current) < 1) return;

      lastHeightRef.current = nextPx;

      gsap.to(scrollWrapperRef.current, {
        height: nextPx,
        duration: DURATION,
        ease: EASE_IN_OUT,
        overwrite: "auto",
      });
    };

    const scheduleHeightTween = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(animateToCurrentHeight);
    };

    scheduleHeightTween();

    let observer = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(scheduleHeightTween);
      observer.observe(contentRef.current);
    }

    window.addEventListener("resize", scheduleHeightTween);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (observer) observer.disconnect();
      window.removeEventListener("resize", scheduleHeightTween);
    };
  }, [isMounted, children, getClampedHeightPx]);

  // Body scroll lock & Escape key handler
  useEffect(() => {
    if (!isMounted) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (closeOnEscape && e.key === "Escape") {
        handleRequestClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMounted, closeOnEscape, handleRequestClose]);

  if (!isMounted || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title || ariaLabel}
      className="fixed inset-0 z-[999] flex items-end justify-center overflow-hidden"
    >
      {/* Backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={() => {
          if (closeOnBackdrop) {
            handleRequestClose();
          }
        }}
        className="fixed inset-0 bg-black/55 will-change-[opacity]"
      />

      {/* Sliding Bottom Sheet Panel */}
      <div
        ref={sheetRef}
        style={{ maxHeight: `${maxHeightVh}dvh`, boxShadow: "var(--shadow-popover)" }}
        className={`relative z-10 flex w-full max-w-4xl flex-col rounded-t-3xl border-t border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] backdrop-blur-2xl will-change-transform mb-0 ${className}`}
      >
        <div
          aria-hidden="true"
          className="mx-auto mt-2.5 mb-1 h-1 w-10 shrink-0 rounded-full bg-[var(--border-strong)]/40"
        />
        <div
          ref={scrollWrapperRef}
          className={`w-full overflow-y-auto ${bodyClassName}`}
        >
          <div ref={contentRef} className="flow-root">
            {children}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
};

export default BottomDrawer;
