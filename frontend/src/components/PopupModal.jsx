// src/components/PopupModal.jsx
import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";

const SIZE_CLASSES = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-3xl",
  xl: "max-w-md md:max-w-6xl",
};

const PopupModal = ({
  icon: Icon,
  dotColor = "",
  title = "Modal",
  ariaLabel = "Open modal",
  showName = false,
  alwaysShowName = false,
  hideNameOnLaptop = false,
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

  const modalRef = useRef(null);
  const backdropRef = useRef(null);
  const isOpenRef = useRef(false);

  const setOpenState = useCallback(
    (nextOpen) => {
      if (!isControlled) {
        setInternalOpen(nextOpen);
      }
      onOpenChange?.(nextOpen);
    },
    [isControlled, onOpenChange],
  );

  const closeModal = useCallback(() => {
    if (!isOpenRef.current) return;
    isOpenRef.current = false;
    setOpenState(false);

    const tl = gsap.timeline({
      onComplete: () => {
        setShowModal(false);
      },
    });

    tl.to(modalRef.current, {
      opacity: 0,
      scale: 0.97,
      y: 4,
      duration: 0.2,
      ease: "power2.in",
    }).to(
      backdropRef.current,
      {
        opacity: 0,
        duration: 0.15,
        ease: "power1.in",
      },
      "-=0.15",
    );
  }, [setOpenState]);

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
    const handleExternalClose = () => {
      closeModal();
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && isOpenRef.current) {
        closeModal();
      }
    };

    window.addEventListener("close-popup-modal", handleExternalClose);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("close-popup-modal", handleExternalClose);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeModal]);

  useEffect(() => {
    if (!showModal) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [showModal]);

  useEffect(() => {
    if (isOpen && showModal && modalRef.current && backdropRef.current) {
      gsap.fromTo(
        backdropRef.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.2, ease: "power1.out" },
      );
      gsap.fromTo(
        modalRef.current,
        { opacity: 0, scale: 0.97, y: 4 },
        { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" },
      );
    }
  }, [isOpen, showModal]);

  const widthClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const defaultTriggerClass =
    "w-full p-2.5 rounded-sm text-[var(--text-secondary)] hover:bg-[var(--bg-card)] hover:text-[var(--text-main)] transition-colors flex items-center justify-start md:justify-center gap-2 cursor-pointer";

  const resolvedLabelVisibility = alwaysShowName
    ? ""
    : hideNameOnLaptop
      ? "lg:hidden"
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
            {Icon && <Icon size={14} className="shrink-0" />}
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
            onClick={closeModal}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-[2px] py-4"
            style={{ opacity: 0 }}
          >
            <div
              ref={modalRef}
              onClick={(e) => e.stopPropagation()}
              className={`w-full ${widthClass} px-3.5 sm:px-6 max-h-[90dvh] overflow-y-auto`}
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
