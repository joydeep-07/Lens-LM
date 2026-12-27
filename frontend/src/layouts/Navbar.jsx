import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import { Paperclip, PanelRightOpen, SquarePen, User } from "lucide-react";
import StatusBadge from "../ui/StatusBadge";
import PopupModal from "../components/PopupModal";
import BottomDrawer from "../components/BottomDrawer";
import AuthCard from "../ui/AuthCard";
import ThemeToggle from "../components/ThemeToggle";
import QrCode from "../ui/QrCode";
import Wifi from "../ui/Wifi";
import MobileDocsDrawer from "../components/docs/MobileDocsDrawer";
import LazyImage from "../components/LazyImage";
import ModelSelector from "../components/chat/ModelSelector";

const Navbar = ({
  variant = "default", // "default" | "chat"
  onNewChat,
  onOpenSidePanel,
  onOpenDocsSidebar,
  showThemeToggleOnAuth = false,
  selectedModel,
  setSelectedModel,
  models = ["Lens Mini", "Lens Pro", "Lens Ultra"],
  filesCount = 0,
  onOpenSource,
  isSourceCollapsed = false,
  onExpandSource,
}) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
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
      <header className="relative z-30 flex w-full shrink-0 items-center justify-between px-3.5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5 sm:px-5 sm:pt-3.5">
        {/* LEFT: Hamburger (mobile) + Brand / Model Selector */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          {onOpenSidePanel ? (
            <button
              type="button"
              onClick={onOpenSidePanel}
              aria-label="Toggle chat history drawer"
              title="Menu & chat history"
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--icon-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] active:scale-95 md:hidden"
            >
              <svg
                width="18"
                height="14"
                viewBox="0 0 18 14"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path
                  d="M1.5 3.5H16.5M1.5 10.5H16.5"
                  stroke="currentColor"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          ) : null}

          {selectedModel && setSelectedModel ? (
            <ModelSelector
              selectedModel={selectedModel}
              onSelectModel={setSelectedModel}
              models={models}
            />
          ) : (
            <Link
              to="/"
              className={`${onOpenSidePanel ? "hidden md:flex" : "flex"} w-fit shrink-0 items-center justify-start gap-2 md:gap-2.5`}
            >
              <LazyImage
                src="/logo.svg"
                alt="Lens LM Logo"
                width={28}
                height={28}
                priority
                className="h-6 w-6 shrink-0 object-contain sm:h-7 sm:w-7"
              />
              <span className="font-heading whitespace-nowrap text-base font-light leading-none tracking-tight text-[var(--text-main)] sm:text-xl">
                Lens L<span className="text-xs sm:text-sm">M</span>
              </span>
            </Link>
          )}
        </div>

        {/* RIGHT: Mobile New Chat / Sources + Wifi + Status + Theme (if unauth) */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
          {onOpenSource && (
            <button
              type="button"
              onClick={onOpenSource}
              aria-label="Open sources"
              title="Sources"
              className="relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--icon-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] active:scale-95 md:hidden"
            >
              <Paperclip size={18} strokeWidth={1.85} />
              {filesCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--chat-accent)] px-1 text-[9px] font-semibold text-white">
                  {filesCount}
                </span>
              )}
            </button>
          )}

          {onNewChat && (
            <button
              type="button"
              onClick={onNewChat}
              aria-label="New Chat"
              title="New Chat"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[var(--icon-primary)] transition-colors duration-150 hover:bg-[var(--bg-hover)] active:scale-95 md:hidden"
            >
              <SquarePen size={18} strokeWidth={1.85} />
            </button>
          )}

          <div className="hidden items-center md:flex">
            <Wifi />
          </div>

          {isSourceCollapsed && onExpandSource && (
            <button
              type="button"
              onClick={onExpandSource}
              title="Open sources panel"
              aria-label="Open sources panel"
              className="hidden h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--icon-primary)] transition-colors hover:bg-[var(--bg-hover)] md:flex"
            >
              <PanelRightOpen size={17} strokeWidth={1.85} />
            </button>
          )}

          <StatusBadge />

          {!isAuthenticated && <ThemeToggle showName={false} />}
        </div>
      </header>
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
