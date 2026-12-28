import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  MessageSquare,
  User,
  Settings,
  LayoutDashboard,
  Volume2,
  CircleCheckBig,
  ChevronLeft,
  PanelLeftClose,
} from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";
import PopupModal from "../components/PopupModal";
import BottomDrawer from "../components/BottomDrawer";
import ChatHistory from "./ChatHistory";
import Settings69 from "./Settings";
import Profile from "./Profile";
import NewChatButton from "./NewChatButton";
import Files from "./Files";
import VoiceSelector from "./VoiceSelector";
import Rules from "./Rules";
import MobileChatHistory from "./MobileChatHistory";
import LazyImage from "../components/LazyImage";

const MOBILE_BREAKPOINT_PX = 768;

const useIsMobile = (breakpointPx = MOBILE_BREAKPOINT_PX) => {
  const getMatches = () =>
    typeof window !== "undefined" ? window.innerWidth < breakpointPx : false;

  const [isMobile, setIsMobile] = useState(getMatches);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia(`(max-width: ${breakpointPx - 1}px)`);
    const handleChange = () => setIsMobile(mediaQuery.matches);

    handleChange();
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [breakpointPx]);

  return isMobile;
};

const MobileDrawerModalItem = ({
  isMobile,
  icon,
  title,
  ariaLabel,
  desktopExpanded = false,
  children,
}) => {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const handleMobileCapture = (e) => {
    if (!isMobile) return;
    e.preventDefault();
    e.stopPropagation();
    setIsDrawerOpen(true);
  };

  return (
    <>
      <div
        onClickCapture={handleMobileCapture}
        className="w-full flex"
      >
        <PopupModal
          icon={icon}
          title={title}
          ariaLabel={ariaLabel || title}
          showName={true}
          hideNameOnLaptop={!desktopExpanded}
          desktopExpanded={desktopExpanded}
          size="panel"
        >
          {children}
        </PopupModal>
      </div>

      {isMobile && (
        <BottomDrawer
          isOpen={isDrawerOpen}
          onOpenChange={setIsDrawerOpen}
          title={title}
          ariaLabel={ariaLabel || title}
        >
          {children}
        </BottomDrawer>
      )}
    </>
  );
};

const SidePanel = ({
  onNewChat,
  onCloseDrawer,
  selectedVoiceId,
  setSelectedVoiceId,
  onResumeChat,
  onSelectChat,
  selectedChatId = null,
  isDesktopExpanded = false,
  onToggleDesktopSidebar,
}) => {
  const navigate = useNavigate();
  const isMobile = useIsMobile(MOBILE_BREAKPOINT_PX);

  const handleMobileProfileRedirect = (e) => {
    if (window.innerWidth < MOBILE_BREAKPOINT_PX) {
      e.preventDefault();
      e.stopPropagation();
      navigate("/profile");
    }
  };

  return (
    <div className="w-full h-full overflow-hidden flex flex-col justify-between items-start py-4 md:pt-3.5 md:pb-4 bg-transparent">
      {/* Top Section: Brand, New Chat & Scrollable Navigation/History */}
      <div className="flex flex-col items-start w-full flex-1 min-h-0 min-w-0">
        <div className="flex w-full shrink-0 items-center justify-between px-4 pb-3 md:hidden">
          <div className="flex items-center gap-2.5">
            <LazyImage
              src="/logo.svg"
              alt="Lens LM Logo"
              width={24}
              height={24}
              className="h-6 w-6 object-contain shrink-0"
            />
            <span className="font-heading text-lg font-light tracking-tight text-[var(--text-primary,var(--text-main))] leading-none whitespace-nowrap">
              Lens L<span className="text-xs">M</span>
            </span>
          </div>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close menu"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--icon-muted,var(--text-muted))] transition-colors hover:bg-[var(--bg-hover,var(--bg-secondary))] hover:text-[var(--icon-primary,var(--text-main))]"
            >
              <ChevronLeft size={17} />
            </button>
          )}
        </div>

        <div className="flex flex-col items-start gap-0 w-full flex-1 min-h-0 px-3.5 md:px-3">
          {/* Brand Logo Toggle + New Chat Button (Fixed) */}
          <div className="shrink-0 w-full flex-col gap-4 md:gap-2.5 flex pb-3 items-center md:items-start md:pb-2.5">
            {/* Desktop top-left logo toggle aligned with Navbar ModelSelector (pt-3.5 + h-[38px]) */}
            <div className="hidden md:flex h-[38px] w-full items-center justify-between">
              <button
                type="button"
                onClick={onToggleDesktopSidebar}
                aria-expanded={isDesktopExpanded}
                aria-label={
                  isDesktopExpanded ? "Close sidebar" : "Open sidebar"
                }
                title={isDesktopExpanded ? "Close sidebar" : "Open sidebar"}
                className="flex h-[38px] w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 hover:bg-[var(--bg-hover,var(--bg-card))] active:scale-95"
              >
                <LazyImage
                  src="/logo.svg"
                  alt="Lens LM Logo"
                  width={24}
                  height={24}
                  priority
                  className="h-6 w-6 shrink-0 object-contain"
                />
              </button>

              <AnimatePresence initial={false}>
                {isDesktopExpanded && (
                  <motion.button
                    key="sidebar-collapse-btn"
                    type="button"
                    onClick={onToggleDesktopSidebar}
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.85 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    aria-label="Close sidebar"
                    title="Close sidebar"
                    className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--icon-muted,var(--text-muted))] transition-colors hover:bg-[var(--bg-hover,var(--bg-secondary))] hover:text-[var(--icon-primary,var(--text-main))]"
                  >
                    <PanelLeftClose size={16} strokeWidth={1.85} />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile logo (preserved) */}
            <LazyImage
              src="/logo.svg"
              alt="Lens LM Logo"
              width={24}
              height={24}
              priority
              className="mr-0.5 h-6 w-6 shrink-0 object-contain md:hidden"
            />

            <NewChatButton
              onClick={onNewChat}
              showName={true}
              hideNameOnLaptop={!isDesktopExpanded}
              desktopExpanded={isDesktopExpanded}
            />
          </div>

          {/* Scrollable Middle Box */}
          <div className="w-full flex-1 min-h-0 border-y py-2.5 border-[var(--border-subtle,var(--border-light))] overflow-y-auto overflow-x-hidden overscroll-contain pr-0.5">
            <div className="flex flex-col gap-2 w-full items-start">
              <div className="hidden md:flex md:w-full items-center justify-start">
                <PopupModal
                  icon={MessageSquare}
                  title="Chat History"
                  ariaLabel="Chat History"
                  showName={true}
                  hideNameOnLaptop={!isDesktopExpanded}
                  desktopExpanded={isDesktopExpanded}
                  size="panel"
                >
                  <ChatHistory onResumeChat={onResumeChat} />
                </PopupModal>
              </div>

              <MobileDrawerModalItem
                isMobile={isMobile}
                icon={LayoutDashboard}
                title="Documents"
                ariaLabel="Documents"
                desktopExpanded={isDesktopExpanded}
              >
                <Files />
              </MobileDrawerModalItem>

              <MobileDrawerModalItem
                isMobile={isMobile}
                icon={CircleCheckBig}
                title="Rules Settings"
                ariaLabel="Rules Settings"
                desktopExpanded={isDesktopExpanded}
              >
                <Rules />
              </MobileDrawerModalItem>

              <MobileDrawerModalItem
                isMobile={isMobile}
                icon={Volume2}
                title="Voice Settings"
                ariaLabel="Voice Settings"
                desktopExpanded={isDesktopExpanded}
              >
                <VoiceSelector
                  selectedVoiceId={selectedVoiceId}
                  setSelectedVoiceId={setSelectedVoiceId}
                />
              </MobileDrawerModalItem>
            </div>

            {/* Mobile Chat History (preserved) */}
            <div className="flex md:hidden flex-col w-full min-w-0 pt-2">
              <MobileChatHistory
                selectedChatId={selectedChatId}
                onSelectChat={(chatId) => {
                  (onSelectChat || onResumeChat)?.(chatId);
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section: Theme, Settings, Profile (Fixed) */}
      <div className="shrink-0 flex flex-col items-start gap-1.5 w-full pt-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-3.5 md:px-3 bg-transparent">
        <ThemeToggle
          showName={true}
          hideNameOnLaptop={!isDesktopExpanded}
          desktopExpanded={isDesktopExpanded}
        />

        <div
          onClickCapture={handleMobileProfileRedirect}
          className="w-full flex"
        >
          <PopupModal
            icon={Settings}
            title="Settings"
            ariaLabel="Settings"
            showName={true}
            hideNameOnLaptop={!isDesktopExpanded}
            desktopExpanded={isDesktopExpanded}
            size="panel"
          >
            <Settings69 />
          </PopupModal>
        </div>

        <div
          onClickCapture={handleMobileProfileRedirect}
          className="w-full flex"
        >
          <PopupModal
            icon={User}
            title="Profile"
            ariaLabel="Profile"
            showName={true}
            hideNameOnLaptop={!isDesktopExpanded}
            desktopExpanded={isDesktopExpanded}
            size="panel"
          >
            <Profile />
          </PopupModal>
        </div>
      </div>
    </div>
  );
};

export default SidePanel;
