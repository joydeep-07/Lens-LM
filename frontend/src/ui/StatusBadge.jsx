import React, { useState, useEffect } from "react";
import { Activity, CheckCircle2, AlertCircle } from "lucide-react";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import PopupModal from "../components/PopupModal";

const VERSION = "V3.2";

const StatusBadge = () => {
  const [isHealthy, setIsHealthy] = useState(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await api.get(endpoints.health);
        setIsHealthy(Boolean(response.data?.success));
      } catch (error) {
        console.error("Health check failed:", error);
        setIsHealthy(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleClose = () => {
    setIsOpen(false);
  };

  const getBadgeConfig = () => {
    if (isHealthy === null) {
      return {
        dotColor: "bg-[var(--google-yellow)]",
        text: "Checking...",
        pulse: "animate-pulse",
      };
    }
    if (isHealthy) {
      return {
        dotColor: "bg-[var(--google-green)]",
        text: `${VERSION} Live`,
        pulse: "animate-pulse",
      };
    }
    return {
      dotColor: "bg-[var(--google-red)]",
      text: `${VERSION} Offline`,
      pulse: "animate-pulse",
    };
  };

  const { dotColor, text, pulse } = getBadgeConfig();

  return (
    <>
      <div className="flex items-center justify-end shrink-0">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={`View system status details (${text})`}
          title={text}
          className="flex items-center justify-center md:gap-2 p-2 md:px-3 md:py-1.5 rounded-full bg-[var(--bg-card)]/50 border border-[var(--border-light)]/50 text-[10px] font-medium text-[var(--text-secondary)] hover:border-[var(--border-light)] transition-colors cursor-pointer"
        >
          <span
            className={`h-2.5 w-2.5 md:h-2 md:w-2 rounded-full shrink-0 ${dotColor} ${pulse}`}
          />
          <span className="hidden md:inline tracking-wider font-medium">
            {text}
          </span>
        </button>
      </div>

      <PopupModal
        title="System Status"
        ariaLabel="System status details"
        size="dialog"
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <div
          aria-labelledby="status-modal-title"
          style={{ boxShadow: "var(--shadow-popover)" }}
          className="relative flex w-full max-h-[calc(100dvh-2rem)] flex-col items-center overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] px-5 py-6 backdrop-blur-xl"
        >
          {/* Status icon */}
          <div
            className={`flex items-center justify-center rounded-full border p-3.5 sm:p-4 ${
              isHealthy === null
                ? "border-[var(--google-yellow)]/20 bg-[var(--google-yellow)]/10"
                : "border-[var(--border-light)]/20 bg-[var(--bg-card)]/40"
            }`}
          >
            {isHealthy === null ? (
              <Activity
                className="text-[var(--google-yellow)] animate-pulse"
                size={22}
              />
            ) : isHealthy ? (
              <CheckCircle2 className="text-[var(--google-green)]" size={22} />
            ) : (
              <AlertCircle className="text-[var(--google-red)]" size={22} />
            )}
          </div>

          {/* Status title */}
          <h2
            id="status-modal-title"
            className="mt-4 text-center font-heading text-base sm:text-lg font-medium tracking-wider text-[var(--text-main)]"
          >
            {isHealthy === null
              ? "Checking system status..."
              : isHealthy
                ? `Version ${VERSION} is fully operational`
                : `Version ${VERSION} is experiencing issues`}
          </h2>

          {/* Status description */}
          <p className="mt-2 text-center text-xs leading-relaxed text-[var(--text-secondary)]/80">
            {isHealthy === null
              ? "Connecting to the server to verify the current application health status. Please wait a moment."
              : isHealthy
                ? "All backend endpoints and services are responding normally. You are running the latest stable release."
                : "Unable to reach the health check endpoint or services are down. Some features may not function correctly."}
          </p>

          {/* Status indicator footer */}
          <div className="mt-5 flex w-full items-center justify-between gap-3 border-t border-[var(--border-light)]/40 pt-4">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full shrink-0 ${
                  isHealthy === null
                    ? "bg-[var(--google-yellow)]"
                    : isHealthy
                      ? "bg-[var(--google-green)]"
                      : "bg-[var(--google-red)]"
                }`}
              />
              <span className="text-xs text-[var(--text-secondary)]">
                {isHealthy === null
                  ? "Checking"
                  : isHealthy
                    ? "Operational"
                    : "Offline / Error"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="h-9 shrink-0 cursor-pointer rounded-full bg-[var(--accent-primary)] px-5 text-xs font-medium text-[var(--main)] transition-all hover:opacity-90 active:scale-[0.98]"
            >
              Got it
            </button>
          </div>
        </div>
      </PopupModal>
    </>
  );
};

export default StatusBadge;
