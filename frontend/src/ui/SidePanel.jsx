// src/ui/SidePanel.jsx
import React from "react";
import { useNavigate } from "react-router-dom"; 
import {
  MessageSquare,
  User,
  Settings,
  LayoutDashboard,
  Volume2,
  CircleCheckBig,
} from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";
import PopupModal from "../components/PopupModal";
import ChatHistory from "./ChatHistory";
import Settings69 from "./Settings";
import Profile from "./Profile";
import NewChatButton from "./NewChatButton";
import Files from "./Files";
import VoiceSelector from "./VoiceSelector";
import Rules from "./Rules";

const MOBILE_BREAKPOINT_PX = 768;

const SidePanel = ({
  onNewChat,
  selectedVoiceUri,
  setSelectedVoiceUri,
  onResumeChat,
}) => {
  const navigate = useNavigate();

  const handleMobileProfileRedirect = (e) => {
    if (window.innerWidth < MOBILE_BREAKPOINT_PX) {
      e.preventDefault();
      e.stopPropagation();
      navigate("/profile");
    }
  };

  return (
    <div className="w-full md:w-12 h-full flex flex-col justify-between items-start md:items-center py-4 bg-[var(--bg-main)]">
      {/* Top Section: New Chat & Main Navigation */}
      <div className="flex flex-col items-start md:items-center gap-4 w-full px-3 md:px-2">
        {/* New Chat Button */}
        <NewChatButton
          onClick={onNewChat}
          showName={true}
          hideNameOnLaptop={true}
        />
        <div className="w-full md:w-8 h-[1px] bg-[var(--border-light)] my-1" />

        {/* Chat List / History Shortcuts */}
        <div className="flex flex-col gap-2 w-full items-start md:items-center">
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

          <PopupModal
            icon={LayoutDashboard}
            title="Documents"
            ariaLabel="Documents"
            showName={true}
            hideNameOnLaptop={true}
            size="panel"
          >
            <Files />
          </PopupModal>

          <PopupModal
            icon={CircleCheckBig}
            title="Rules Settings"
            ariaLabel="Rules Settings"
            showName={true}
            hideNameOnLaptop={true}
            size="panel"
          >
            <Rules />
          </PopupModal>

          <PopupModal
            icon={Volume2}
            title="Voice Settings"
            ariaLabel="Voice Settings"
            showName={true}
            hideNameOnLaptop={true}
            size="panel"
          >
            <VoiceSelector
              selectedVoiceUri={selectedVoiceUri}
              setSelectedVoiceUri={setSelectedVoiceUri}
            />
          </PopupModal>
        </div>
      </div>

      {/* Bottom Section: Theme, Settings, Profile */}
      <div className="flex flex-col items-start md:items-center gap-2 w-full px-3 md:px-2">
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
