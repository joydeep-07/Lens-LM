// src/ui/NewChatButton.jsx
import { Plus } from "lucide-react";
import React from "react";

const NewChatButton = ({
  onClick,
  showName = true,
  hideNameOnLaptop = false,
  desktopExpanded = false,
}) => {
  const labelVisibilityClass = desktopExpanded
    ? "whitespace-nowrap opacity-100 transition-opacity duration-200"
    : hideNameOnLaptop
      ? "whitespace-nowrap md:hidden"
      : "hidden lg:inline whitespace-nowrap";

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={onClick}
        title="New chat"
        aria-label="New chat"
        className={`flex w-full cursor-pointer items-center justify-start rounded-full text-sm font-medium transition-colors duration-150 hover:bg-[var(--bg-hover,var(--bg-card))] ${
          hideNameOnLaptop || desktopExpanded
            ? "h-10 gap-2.5 px-4 md:gap-1.5 md:px-0 md:pr-3"
            : "gap-2.5 px-4 py-2.5"
        }`}
      >
        <span
          className={`flex shrink-0 items-center justify-center ${
            hideNameOnLaptop || desktopExpanded ? "md:h-10 md:w-10" : ""
          }`}
        >
          <Plus
            size={17}
            strokeWidth={2}
            className="shrink-0 text-[var(--chat-accent,var(--text-secondary))]"
          />
        </span>
        {showName && (
          <span className={`text-sm font-medium ${labelVisibilityClass}`}>
            New Chat
          </span>
        )}
      </button>
    </div>
  );
};

export default NewChatButton;
