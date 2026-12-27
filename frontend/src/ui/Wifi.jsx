import React, { useEffect, useState } from "react";
import { WifiIcon, WifiLow, WifiOff } from "lucide-react";
import PopupModal from "../components/PopupModal";

export default function Wifi() {
  const [isOpen, setIsOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("online");

  // Detect network status.
  useEffect(() => {
    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;

    const checkConnection = () => {
      if (!navigator.onLine) {
        setConnectionStatus("offline");
        return;
      }

      if (connection) {
        const { effectiveType, downlink, rtt } = connection;

        if (
          effectiveType === "slow-2g" ||
          effectiveType === "2g" ||
          (downlink !== undefined && downlink < 0.15) ||
          (rtt !== undefined && rtt > 2000)
        ) {
          setConnectionStatus("slow");
          return;
        }
      }

      setConnectionStatus("online");
    };

    checkConnection();

    window.addEventListener("online", checkConnection);
    window.addEventListener("offline", checkConnection);
    connection?.addEventListener("change", checkConnection);

    return () => {
      window.removeEventListener("online", checkConnection);
      window.removeEventListener("offline", checkConnection);
      connection?.removeEventListener("change", checkConnection);
    };
  }, []);

  const handleClose = () => {
    setIsOpen(false);
  };

  const isOffline = connectionStatus === "offline";
  const isSlow = connectionStatus === "slow";

  return (
    <>
      {/* Wi-Fi button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Check internet connection"
        title="Internet connection"
        className="rounded-lg p-2 text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors hover:bg-[var(--bg-secondary)]"
      >
        {isOffline ? (
          <WifiOff
            size={19}
            strokeWidth={1.8}
            className="text-[var(--google-red)]  "
          />
        ) : isSlow ? (
          <WifiLow
            size={19}
            strokeWidth={1.8}
            className="text-[var(--google-yellow)] "
          />
        ) : (
          <WifiIcon size={19} strokeWidth={1.8} />
        )}
      </button>

      {/* Connection status popup */}
      <PopupModal
        title="Internet Connection"
        ariaLabel="Internet connection status"
        size="dialog"
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <div
          aria-labelledby="wifi-modal-title"
          style={{ boxShadow: "var(--shadow-popover)" }}
          className="relative flex w-full max-h-[calc(100dvh-2rem)] flex-col items-center overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] px-5 py-6 backdrop-blur-xl"
        >
          {/* Status icon */}
          <div
            className={`flex items-center justify-center rounded-full border p-4 ${
              isOffline
                ? "border-red-500/20 bg-red-500/10"
                : isSlow
                  ? "border-[var(--google-yellow)]/20 bg-[var(--google-yellow)]/10"
                  : "border-[var(--google-green)]/20 bg-[var(--google-green)]/10"
            }`}
          >
            {isOffline ? (
              <WifiOff className="text-red-500" size={22} />
            ) : isSlow ? (
              <WifiLow className="text-[var(--google-yellow)]" size={22} />
            ) : (
              <WifiIcon className="text-[var(--google-green)]" size={22} />
            )}
          </div>

          {/* Status title */}
          <h2
            id="wifi-modal-title"
            className="font-heading mt-4 text-center text-lg font-light tracking-tight text-[var(--text-primary)]"
          >
            {isOffline
              ? "You are offline"
              : isSlow
                ? "Poor internet connection"
                : "Internet connection is stable"}
          </h2>

          {/* Status description */}
          <p className="mt-2 text-center text-xs leading-relaxed text-[var(--text-secondary)]/80">
            {isOffline
              ? "Your device appears to be disconnected from the internet. Check your Wi-Fi or mobile data connection and try again."
              : isSlow
                ? "Your internet connection is slower than expected. Some features may take longer to load or respond."
                : "Your device appears to be connected to the internet. You can continue using the application normally."}
          </p>

          {/* Status indicator */}
          <div className="mt-5 flex w-full items-center justify-between border-t border-[var(--border-light)]/40 pt-4">
            <div className="flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  isOffline
                    ? "bg-red-500"
                    : isSlow
                      ? "bg-[var(--google-yellow)]"
                      : "bg-[var(--google-green)]"
                }`}
              />

              <span className="text-xs text-[var(--text-secondary)]">
                {isOffline
                  ? "Disconnected"
                  : isSlow
                    ? "Unstable connection"
                    : "Connected"}
              </span>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="h-9 cursor-pointer rounded-full bg-[var(--accent-primary)] px-5 text-xs font-medium text-[var(--main)] transition-all hover:opacity-90 active:scale-[0.98]"
            >
              Got it
            </button>
          </div>
        </div>
      </PopupModal>
    </>
  );
}
