import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Equal, User } from "lucide-react";
import StatusBadge from "../ui/StatusBadge";
import PopupModal from "../components/PopupModal";
import BottomDrawer from "../components/BottomDrawer";
import AuthCard from "../ui/AuthCard";
import ThemeToggle from "../components/ThemeToggle";
import QrCode from "../ui/QrCode";
import Wifi from "../ui/Wifi";
import NewChatButton from "../ui/NewChatButton";
import MobileDocsDrawer from "../components/docs/MobileDocsDrawer";
import LazyImage from "../components/LazyImage";

const Navbar = ({
  variant = "default", // "default" | "chat"
  onNewChat,
  onOpenSidePanel,
  onOpenDocsSidebar,
  showThemeToggleOnAuth = false,
}) => {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const location = useLocation();

  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [socialMessage, setSocialMessage] = useState("");
  const [isMobileAuthOpen, setIsMobileAuthOpen] = useState(false);
  const [isDocsSidebarOpen, setIsDocsSidebarOpen] = useState(false);

  const isChat = variant === "chat";

  useEffect(() => {
    if (isAuthenticated) {
      setIsMobileAuthOpen(false);
    }
  }, [isAuthenticated]);

  const handleOpenDocsSidebar = () => {
    if (onOpenDocsSidebar) {
      onOpenDocsSidebar();
      return;
    }
    setIsDocsSidebarOpen(true);
  };

  const handleAuthModeChange = (mode) => {
    if (authLoading || authMode === mode) return;
    setSocialMessage("");
    setAuthMode(mode);
  };

  const handleMobileDrawerChange = (open) => {
    if (authLoading) return;
    setIsMobileAuthOpen(open);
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

  const renderAuthControls = () => {
    if (isAuthenticated) {
      return (
        <>
          <Link
            to="/profile"
            aria-label="Open profile"
            className="flex md:hidden items-center gap-1.5 px-1.5 sm:px-3 py-1.5 text-[10px] font-medium text-[var(--text-main)] hover:border-[var(--google-blue)] transition-colors whitespace-nowrap"
          >
            <User
              size={18}
              strokeWidth={1.8}
              className="shrink-0 text-[var(--text-secondary)]"
            />
           
          </Link>
        </>
      );
    }

    return (
      <>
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
            onOpenChange={handleMobileDrawerChange}
            title="Sign In"
            ariaLabel="Sign In drawer"
          >
            {isMobileAuthOpen && renderAuthCard()}
          </BottomDrawer>
        </div>

        {/* Desktop/Laptop Sign In Popup Modal (>=768px) */}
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
      </>
    );
  };

  if (isChat) {
    return (
      <nav className="flex items-center justify-between w-full bg-transparent rounded-full shrink-0 px-4 sm:px-3 py-4 sm:py-2.5">
        {/* Left: Brand / SidePanel Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          {onOpenSidePanel ? (
            <button
              type="button"
              onClick={onOpenSidePanel}
              aria-label="Toggle chat history drawer"
              className="flex md:hidden items-center gap-2 px-1.5 py-1 rounded-lg text-[var(--text-main)] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
            >
              <div className="div flex flex-col gap-[7px] ">
                <div className="border h-[2px] bg-[var(--text-main)] w-[20px] border-[var(--text-main)] "></div>
                <div className="border h-[2px] bg-[var(--text-main)] w-[20px] border-[var(--text-main)] "></div>
              </div>
              <div className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center shrink-0">
                <LazyImage
                  src="/logo.svg"
                  alt="Lens LM Logo"
                  width={36}
                  height={36}
                  priority
                  className="h-6 w-6 sm:h-7 sm:w-7 md:h-9 md:w-9 object-contain"
                />
              </div>
            </button>
          ) : null}

          <Link
            to="/"
            className={`${onOpenSidePanel ? "hidden md:flex" : "flex"} items-center justify-start gap-2 md:gap-2.5 shrink-0 w-fit`}
          >
            <div className="flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center shrink-0">
              <LazyImage
                src="/logo.svg"
                alt="Lens LM Logo"
                width={28}
                height={28}
                priority
                className="h-6 w-6 sm:h-7 sm:w-7 object-contain"
              />
            </div>
            <span className="font-heading text-base sm:text-xl font-light tracking-tight text-[var(--text-main)] leading-none whitespace-nowrap">
              Lens L<span className="text-xs sm:text-sm">M</span>
            </span>
          </Link>
        </div>

        {/* Right: Chat Controls + Status + Mobile Profile/Auth */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {onNewChat && (
            <div className="md:hidden">
              <NewChatButton onClick={onNewChat} />
            </div>
          )}

          <div className="hidden md:flex items-center">
            <Wifi />
          </div>

          <StatusBadge />

          {!isAuthenticated && <ThemeToggle showName={false} />}

          {/* {renderAuthControls()} */}
        </div>
      </nav>
    );
  }

  return (
    <nav className="sticky top-0 z-50 w-full px-0 sm:px-6 py-0 sm:py-3">
      <div className="mx-auto flex w-full items-center justify-between md:grid md:grid-cols-3 md:border-none border border-[var(--border-light)]/20 gap-2 sm:gap-4 rounded-full md:rounded-none bg-[var(--bg-main)]/80 md:bg-transparent backdrop-blur-md md:backdrop-blur-none px-4 py-3 md:p-0">
        {/* LOGO AND TITLE */}
        {!isAuthenticated ? (
          <div className="flex items-center justify-start shrink-0 w-fit">
            {/* Mobile (<768px): Menu + Logo opens Documentation sidebar */}
            <button
              type="button"
              onClick={handleOpenDocsSidebar}
              aria-label="Open documentation navigation"
              className="flex md:hidden items-center justify-start gap-2 shrink-0 w-fit -my-1.5 -ml-1.5 px-1.5 py-1.5 rounded-full cursor-pointer transition-transform duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--google-blue)]/50"
            >
              {/* MENU ICON */}
              <div className="div flex flex-col gap-[7px] ">
                <div className="border h-[2px] bg-[var(--text-main)] w-[20px] border-[var(--text-main)] "></div>
                <div className="border h-[2px] bg-[var(--text-main)] w-[20px] border-[var(--text-main)] "></div>
              </div>
              <div className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center shrink-0">
                <LazyImage
                  src="/logo.svg"
                  alt="Lens LM Logo"
                  width={36}
                  height={36}
                  priority
                  className="h-6 w-6 sm:h-7 sm:w-7 md:h-9 md:w-9 object-contain"
                />
              </div>
            </button>

            {/* Desktop (>=768px): Logo + Title navigates home */}
            <Link
              to="/"
              className="hidden md:flex items-center justify-start gap-2 md:gap-3 shrink-0 w-fit"
            >
              <div className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center shrink-0">
                <LazyImage
                  src="/logo.svg"
                  alt="Lens LM Logo"
                  width={36}
                  height={36}
                  priority
                  className="h-6 w-6 sm:h-7 sm:w-7 md:h-9 md:w-9 object-contain"
                />
              </div>

              <span className="font-heading flex items-end text-base sm:text-xl font-light tracking-tight text-[var(--text-main)] leading-none whitespace-nowrap">
                Lens L
                <span className="text-xs sm:text-sm translate-y-[2px]">M</span>
              </span>
            </Link>
          </div>
        ) : (
          <Link
            to="/"
            className="flex items-center justify-start gap-2 md:gap-3 shrink-0 w-fit"
          >
            {/* MENU ICON */}
            <div className="div md:hidden flex flex-col gap-[7px] ">
              <div className="border h-[2px] bg-[var(--text-main)] w-[20px] border-[var(--text-main)] "></div>
              <div className="border h-[2px] bg-[var(--text-main)] w-[20px] border-[var(--text-main)] "></div>
            </div>
            <div className="flex h-7 w-7 sm:h-9 sm:w-9 items-center justify-center shrink-0">
              <LazyImage
                src="/logo.svg"
                alt="Lens LM Logo"
                width={36}
                height={36}
                priority
                className="h-6 w-6 sm:h-7 sm:w-7 md:h-9 md:w-9 object-contain"
              />
            </div>

            <span className="font-heading hidden md:flex items-end text-base sm:text-xl font-light tracking-tight text-[var(--text-main)] leading-none whitespace-nowrap">
              Lens L
              <span className="text-xs sm:text-sm translate-y-[2px]">M</span>
            </span>
          </Link>
        )}

        {/* CENTER: NAVIGATION LINKS (DESKTOP) */}
        <div className="hidden md:flex items-center justify-center gap-6 text-xs text-[var(--text-secondary)]">
          <Link
            to="/docs"
            className={`font-medium tracking-wider hover:text-[var(--google-blue)] transition-colors ${
              location.pathname === "/docs" ||
              location.pathname.startsWith("/docs/documentation")
                ? "text-[var(--google-blue)]"
                : ""
            }`}
          >
            Documentation
          </Link>

          <Link
            to="/docs/support"
            className={`font-medium tracking-wider hover:text-[var(--google-blue)] transition-colors ${
              location.pathname.startsWith("/docs/support")
                ? "text-[var(--google-blue)]"
                : ""
            }`}
          >
            Support
          </Link>

          <Link
            to="/docs/privacy"
            className={`font-medium tracking-wider hover:text-[var(--google-blue)] transition-colors ${
              location.pathname.startsWith("/docs/privacy")
                ? "text-[var(--google-blue)]"
                : ""
            }`}
          >
            Privacy
          </Link>
        </div>

        {/* RIGHT: AUTH ACTION + STATUS BADGE + UTILITIES */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2.5 md:gap-3 shrink-0">
          {renderAuthControls()}

          <StatusBadge />

          <div className="hidden md:block h-5 sm:h-7 border-l border-[var(--border-light)]/50 shrink-0" />

          <div className="flex items-center gap-2 md:gap-4 shrink-0">
            {(!isAuthenticated || showThemeToggleOnAuth) && (
              <ThemeToggle showName={false} />
            )}

            {/* QR code hidden on mobile screens (<768px) */}
            <div className="hidden md:flex items-center shrink-0">
              <QrCode />
            </div>
          </div>
        </div>
      </div>

      {!isAuthenticated && !onOpenDocsSidebar && (
        <MobileDocsDrawer
          isOpen={!isAuthenticated && isDocsSidebarOpen}
          onClose={() => setIsDocsSidebarOpen(false)}
          layoutIdPrefix="navbar-mobile"
        />
      )}
    </nav>
  );
};

export default Navbar;
