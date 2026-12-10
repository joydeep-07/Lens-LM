import React, { useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../ui/StatusBadge";
import PopupModal from "../components/PopupModal";
import AuthCard from "../ui/AuthCard";
import ThemeToggle from "../components/ThemeToggle";
import QrCode from "../ui/QrCode";

const Navbar = () => {
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [socialMessage, setSocialMessage] = useState("");

  const handleAuthModeChange = (mode) => {
    if (authLoading || authMode === mode) return;
    setSocialMessage("");
    setAuthMode(mode);
  };

  return (
    <nav className="sticky top-0 z-50 w-full px-2 sm:px-6 py-2 sm:py-3">
      <div className="mx-auto grid w-full grid-cols-2 md:grid-cols-3 items-center gap-2 sm:gap-4 rounded-2xl md:rounded-none bg-[var(--bg-main)]/80 md:bg-transparent backdrop-blur-md md:backdrop-blur-none px-2.5 py-1.5 md:p-0">
        {/* LOGO AND TITLE */}
        <a
          href="#"
          className="flex items-center justify-start gap-2 md:gap-3 shrink-0 w-fit"
        >
          <div className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center shrink-0">
            <img
              src="/logo.svg"
              alt="Lens LM Logo"
              className="h-6 w-6 sm:h-7 sm:w-7 md:h-9 md:w-9 object-contain"
            />
          </div>

          <span className="font-heading text-base sm:text-xl font-light tracking-tight text-[var(--text-main)] leading-none whitespace-nowrap">
            Lens L<span className="text-xs sm:text-sm">M</span>
          </span>
        </a>

        {/* CENTER: NAVIGATION LINKS (DESKTOP) */}
        <div className="hidden md:flex items-center justify-center gap-6 text-xs text-[var(--text-secondary)]">
          <Link
            to={"/"}
            className="font-medium tracking-wider hover:text-[var(--google-blue)] transition-colors"
          >
            Documentation
          </Link>

          <Link
            to={"/"}
            className="font-medium tracking-wider hover:text-[var(--google-blue)] transition-colors"
          >
            Support
          </Link>

          <Link
            to={"/"}
            className="font-medium tracking-wider hover:text-[var(--google-blue)] transition-colors"
          >
            Privacy
          </Link>
        </div>

        {/* RIGHT: SIGN IN POPUP + STATUS BADGE + UTILITIES */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 md:gap-3 shrink-0">
          <PopupModal
            dotColor="bg-white"
            title="Sign In"
            ariaLabel="Open Sign In modal"
            showName={true}
            alwaysShowName={true}
            size="xl"
            triggerClassName="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-[var(--google-blue)] border border-[var(--border-light)]/50 text-[10px] font-medium text-white hover:border-[var(--border-light)] transition-colors cursor-pointer whitespace-nowrap"
            labelClassName="tracking-wider font-medium text-white whitespace-nowrap"
          >
            <AuthCard
              authMode={authMode}
              onModeChange={handleAuthModeChange}
              loading={authLoading}
              onLoadingChange={setAuthLoading}
              socialMessage={socialMessage}
              onSocialMessageChange={setSocialMessage}
            />
          </PopupModal>

          <StatusBadge />

          <div className="h-5 sm:h-7 border-l border-[var(--border-light)]/50 shrink-0" />

          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            <ThemeToggle showName={false} />

            {/* QR code hidden on mobile screens (<768px) */}
            <div className="hidden md:flex items-center shrink-0">
              <QrCode />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
