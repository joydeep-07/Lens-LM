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
    <nav className="sticky top-0 z-50 w-full px-3.5 sm:px-6 py-2.5 sm:py-3">
      <div className="mx-auto grid w-full grid-cols-2 md:grid-cols-3 items-center gap-2 sm:gap-4">
        {/* LOGO AND TITLE */}
        <a
          href="#"
          className="flex items-center justify-start gap-2 md:gap-3 shrink-0 w-fit"
        >
          <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center shrink-0">
            <img
              src="/logo.svg"
              alt="Lens LM Logo"
              className="h-7 w-7 md:h-9 md:w-9 object-contain"
            />
          </div>

          <span className="font-heading text-lg sm:text-xl font-light tracking-tight text-[var(--text-main)] leading-none">
            Lens L<span className="text-sm">M</span>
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

        {/* RIGHT: SIGN IN POPUP + STATUS BADGE */}
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <PopupModal
            dotColor="bg-white"
            title="Sign In"
            ariaLabel="Open Sign In modal"
            showName={true}
            alwaysShowName={true}
            size="xl"
            triggerClassName="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--google-blue)] border border-[var(--border-light)]/50 text-[10px] font-medium text-white hover:border-[var(--border-light)] transition-colors cursor-pointer"
            labelClassName="tracking-wider font-medium text-white"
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

          <div className="h-7 border border-[var(--border-light)]/50 "></div>

          <div className="flex gap-4">
           
            <ThemeToggle showName={false} />
            <QrCode />
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
