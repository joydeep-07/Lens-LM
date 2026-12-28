// src/components/PopupModal.jsx
import { useState, useRef, useEffect, useCallback, useId } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";

const SIZE_CLASSES = {
  sm: "max-w-sm",
  dialog: "max-w-[370px] md:max-w-[460px]",
  md: "max-w-lg",
  lg: "max-w-3xl",
  "2xl": "max-w-2xl",
  panel: "max-w-6xl",
  xl: "max-w-md md:max-w-6xl",
};

const activeModalStack = [];
let lockedBodyOverflow = null;

const PopupModal = ({
  icon: Icon,
  dotColor = "",
  title = "Modal",
  ariaLabel = "Open modal",
  showName = false,
  alwaysShowName = false,
  hideNameOnLaptop = false,
  desktopExpanded = false,
  size = "md",
  triggerClassName = "",
  labelClassName = "",
  isOpen: controlledOpen,
  onOpenChange,
  children,
}) => {
  const isControlled = typeof controlledOpen === "boolean";
  const [internalOpen, setInternalOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const isOpen = isControlled ? controlledOpen : internalOpen;

  const modalId = useId();
  const modalRef = useRef(null);
  const backdropRef = useRef(null);
  const timelineRef = useRef(null);
  const isOpenRef = useRef(false);
  const pointerDownOnBackdropRef = useRef(false);

  const setOpenState = useCallback(
    (nextOpen) => {
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  const killAnimations = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
    if (backdropRef.current) {
      gsap.killTweensOf(backdropRef.current);
    }
    if (modalRef.current) {
      gsap.killTweensOf(modalRef.current);
    }
  }, []);

  const closeModal = useCallback(() => {
    if (!isOpenRef.current) return;
    isOpenRef.current = false;
    setOpenState(false);

    if (!backdropRef.current || !modalRef.current) {
      setShowModal(false);
      return;
    }

    killAnimations();

    const tl = gsap.timeline({
      onComplete: () => {
        timelineRef.current = null;
        setShowModal(false);
      },
    });
    timelineRef.current = tl;

    tl.to(modalRef.current, {
      opacity: 0,
      scale: 0.96,
      y: 6,
      duration: 0.18,
      ease: "power2.in",
    }).to(
      backdropRef.current,
      {
        opacity: 0,
        duration: 0.16,
        ease: "power1.in",
      },
      "-=0.14",
    );
  }, [killAnimations, setOpenState]);

  const openModal = useCallback(() => {
    if (isOpenRef.current) return;
    isOpenRef.current = true;
    setShowModal(true);
    setOpenState(true);
  }, [setOpenState]);

  const toggleModal = useCallback(() => {
    if (isOpenRef.current) {
      closeModal();
    } else {
      openModal();
    }
  }, [closeModal, openModal]);

  useEffect(() => {
    if (isOpen && !isOpenRef.current) {
      isOpenRef.current = true;
      setShowModal(true);
    } else if (!isOpen && isOpenRef.current) {
      closeModal();
    }
  }, [isOpen, closeModal]);

  useEffect(() => {
    if (!showModal) return;

    if (!activeModalStack.includes(modalId)) {
      activeModalStack.push(modalId);
    }
    const stackIndex = activeModalStack.indexOf(modalId);
    if (backdropRef.current) {
      backdropRef.current.style.zIndex = String(
        100 + Math.max(stackIndex, 0) * 10,
      );
    }

    if (activeModalStack.length === 1) {
      lockedBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }

    return () => {
      const idx = activeModalStack.indexOf(modalId);
      if (idx !== -1) {
        activeModalStack.splice(idx, 1);
      }
      if (activeModalStack.length === 0) {
        document.body.style.overflow = lockedBodyOverflow ?? "";
        lockedBodyOverflow = null;
      }
    };
  }, [showModal, modalId]);

  useEffect(() => {
    const handleExternalClose = () => {
      closeModal();
    };

    const handleKeyDown = (event) => {
      if (
        event.key === "Escape" &&
        isOpenRef.current &&
        activeModalStack[activeModalStack.length - 1] === modalId
      ) {
        event.stopPropagation();
        closeModal();
      }
    };

    window.addEventListener("close-popup-modal", handleExternalClose);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("close-popup-modal", handleExternalClose);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeModal, modalId]);

  useEffect(() => {
    if (isOpen && showModal && modalRef.current && backdropRef.current) {
      killAnimations();

      const tl = gsap.timeline({
        onComplete: () => {
          timelineRef.current = null;
        },
      });
      timelineRef.current = tl;

      tl.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.22, ease: "power2.out" },
      ).fromTo(
        modalRef.current,
        { opacity: 0, scale: 0.96, y: 6 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.25,
          ease: "power2.out",
          clearProps: "transform",
        },
        0,
      );
    }
  }, [isOpen, showModal, killAnimations]);

  useEffect(() => {
    return () => {
      killAnimations();
    };
  }, [killAnimations]);

  const widthClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const isSidebarItem = hideNameOnLaptop || desktopExpanded;
  const defaultTriggerClass = isSidebarItem
    ? "w-full p-2.5 md:p-0 md:h-9 rounded-sm md:rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)] transition-colors flex items-center justify-start gap-2 md:gap-1.5 cursor-pointer md:pr-2.5 overflow-hidden"
    : "w-full p-2.5 rounded-sm text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)] transition-colors flex items-center justify-start md:justify-center gap-2 cursor-pointer";

  const resolvedLabelVisibility = alwaysShowName
    ? ""
    : desktopExpanded
      ? "whitespace-nowrap"
      : hideNameOnLaptop
        ? "whitespace-nowrap md:hidden"
        : "hidden lg:inline";

  const hasTrigger = Boolean(Icon || dotColor || showName || triggerClassName);

  return (
    <>
      {hasTrigger && (
        <div
          className={
            triggerClassName
              ? "flex items-center justify-end shrink-0"
              : "w-full"
          }
        >
          <button
            type="button"
            onClick={toggleModal}
            title={title}
            aria-label={ariaLabel}
            className={triggerClassName || defaultTriggerClass}
          >
            {dotColor && (
              <span className={`h-2 w-2 rounded-full shrink-0 ${dotColor}`} />
            )}
            {Icon &&
              (isSidebarItem && !triggerClassName ? (
                <span className="flex shrink-0 items-center justify-center md:h-9 md:w-10">
                  <Icon size={14} className="shrink-0" />
                </span>
              ) : (
                <Icon size={14} className="shrink-0" />
              ))}
            {showName && (
              <span
                className={`${labelClassName || "text-sm font-medium"} ${resolvedLabelVisibility}`}
              >
                {title}
              </span>
            )}
          </button>
        </div>
      )}

      {showModal &&
        createPortal(
          <div
            ref={backdropRef}
            onMouseDown={(e) => {
              e.stopPropagation();
              pointerDownOnBackdropRef.current = e.target === e.currentTarget;
            }}
            onClick={(e) => {
              e.stopPropagation();
              if (
                e.target === e.currentTarget &&
                pointerDownOnBackdropRef.current
              ) {
                closeModal();
              }
              pointerDownOnBackdropRef.current = false;
            }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            data-popup-modal="true"
            className="fixed inset-0 flex justify-center overflow-y-auto bg-black/40 backdrop-blur-[2px] p-3.5 sm:p-6"
            style={{ opacity: 0, zIndex: 100 }}
          >
            <div
              ref={modalRef}
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => e.stopPropagation()}
              className={`my-auto w-full ${widthClass} min-w-0`}
              style={{ opacity: 0 }}
            >
              {children}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};

export default PopupModal;
