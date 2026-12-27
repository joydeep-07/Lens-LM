import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MessageSquare,
  User,
  Settings,
  LayoutDashboard,
  Volume2,
  CircleCheckBig,
  ChevronLeft,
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
        className="w-full md:w-auto flex"
      >
        <PopupModal
          icon={icon}
          title={title}
          ariaLabel={ariaLabel || title}
          showName={true}
          hideNameOnLaptop={true}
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
    <div className="w-full md:w-12 h-full overflow-hidden flex flex-col justify-between items-start md:items-center py-4 bg-transparent">
      {/* Top Section: Brand, New Chat & Scrollable Navigation/History */}
      <div className="flex flex-col items-start md:items-center w-full md:w-auto flex-1 min-h-0 min-w-0">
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

        <div className="flex flex-col items-start md:items-center gap-0 w-full flex-1 min-h-0 px-3.5 md:px-2">
          {/* New Chat Button (Fixed) */}
          <div className="shrink-0 w-full flex pb-3 items-center md:justify-center md:pb-2">
            <NewChatButton
              onClick={onNewChat}
              showName={true}
              hideNameOnLaptop={true}
            />
          </div>

          {/* Scrollable Middle Box */}
          <div className="w-full flex-1 min-h-0 border-y py-2.5 border-[var(--border-subtle,var(--border-light))] overflow-y-auto overscroll-contain pr-0.5">
            <div className="flex flex-col gap-2 w-full items-start md:items-center">
              <div className="hidden md:flex md:w-auto items-center justify-center">
                <PopupModal
                  icon={MessageSquare}
                  title="Chat History"
                  ariaLabel="Chat History"
                  showName={true}
                  hideNameOnLaptop={true}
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
              >
                <Files />
              </MobileDrawerModalItem>

              <MobileDrawerModalItem
                isMobile={isMobile}
                icon={CircleCheckBig}
                title="Rules Settings"
                ariaLabel="Rules Settings"
              >
                <Rules />
              </MobileDrawerModalItem>

              <MobileDrawerModalItem
                isMobile={isMobile}
                icon={Volume2}
                title="Voice Settings"
                ariaLabel="Voice Settings"
              >
                <VoiceSelector
                  selectedVoiceId={selectedVoiceId}
                  setSelectedVoiceId={setSelectedVoiceId}
                />
              </MobileDrawerModalItem>
            </div>

            {/* Mobile Chat History */}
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
      <div className="shrink-0 flex flex-col items-start md:items-center gap-1.5 w-full pt-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] px-3.5 md:px-2 bg-transparent">
        <ThemeToggle showName={true} hideNameOnLaptop={true} />

        <div
          onClickCapture={handleMobileProfileRedirect}
          className="w-full md:w-auto flex"
        >
          <PopupModal
            icon={Settings}
            title="Settings"
            ariaLabel="Settings"
            showName={true}
            hideNameOnLaptop={true}
            size="panel"
          >
            <Settings69 />
          </PopupModal>
        </div>

        <div
          onClickCapture={handleMobileProfileRedirect}
          className="w-full md:w-auto flex"
        >
          <PopupModal
            icon={User}
            title="Profile"
            ariaLabel="Profile"
            showName={true}
            hideNameOnLaptop={true}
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
