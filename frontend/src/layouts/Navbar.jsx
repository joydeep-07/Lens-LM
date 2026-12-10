import React, { useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../ui/StatusBadge";
import PopupModal from "../components/PopupModal";
import BottomDrawer from "../components/BottomDrawer";
import AuthCard from "../ui/AuthCard";
import ThemeToggle from "../components/ThemeToggle";
import QrCode from "../ui/QrCode";

const Navbar = () => {
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [socialMessage, setSocialMessage] = useState("");
  const [isMobileAuthOpen, setIsMobileAuthOpen] = useState(false);

  const handleAuthModeChange = (mode) => {
    if (authLoading || authMode === mode) return;
    setSocialMessage("");
    setAuthMode(mode);
  };

  const renderAuthCard = () => (
    <AuthCard
      authMode={authMode}
      onModeChange={handleAuthModeChange}
      loading={authLoading}
      onLoadingChange={setAuthLoading}
      socialMessage={socialMessage}
      onSocialMessageChange={setSocialMessage}
    />
  );

  return (
    <nav className="sticky top-0 z-50 w-full px-0 sm:px-6 py-0 sm:py-3">
      <div className="mx-auto grid w-full grid-cols-2 md:grid-cols-3 border border-[var(--border-light)]/20 items-center gap-2 sm:gap-4 rounded-full md:rounded-none bg-[var(--bg-main)]/80 md:bg-transparent backdrop-blur-md md:backdrop-blur-none px-3 py-3 md:p-0">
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

        {/* RIGHT: SIGN IN (DRAWER ON MOBILE, POPUP MODAL ON DESKTOP) + STATUS BADGE + UTILITIES */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 md:gap-3 shrink-0">
          {/* Mobile Sign In Trigger + Bottom Drawer (<768px) */}
          <div className="md:hidden">
            <button
              type="button"
              onClick={() => setIsMobileAuthOpen(true)}
              aria-label="Open Sign In drawer"
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-[var(--google-blue)] border border-[var(--border-light)]/50 text-[10px] font-medium text-white hover:border-[var(--border-light)] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-white shrink-0" />
              <span className="tracking-wider font-medium text-white whitespace-nowrap">
                Sign In
              </span>
            </button>

            <BottomDrawer
              isOpen={isMobileAuthOpen}
              onOpenChange={setIsMobileAuthOpen}
              title="Sign In"
              ariaLabel="Sign In drawer"
            >
              {renderAuthCard()}
            </BottomDrawer>
          </div>

          {/* Desktop/Laptop Sign In Popup Modal (>=768px) - Unchanged */}
          <div className="hidden md:block">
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
              {renderAuthCard()}
            </PopupModal>
          </div>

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
