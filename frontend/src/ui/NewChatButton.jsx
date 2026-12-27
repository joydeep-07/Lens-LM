// src/ui/NewChatButton.jsx
import { Plus } from "lucide-react";
import React from "react";

const NewChatButton = ({
  onClick,
  showName = true,
  hideNameOnLaptop = false,
}) => {
  return (
    <div className="w-full">
      <button
        type="button"
        onClick={onClick}
        title="New chat"
        aria-label="New chat"
        className="flex w-full cursor-pointer items-center justify-start gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium"
      >
        <Plus
          size={17}
          strokeWidth={2}
          className="shrink-0 text-[var(--chat-accent,var(--text-secondary))]"
        />
        {showName && (
          <span
            className={`text-sm font-medium ${
              hideNameOnLaptop ? "md:hidden" : "hidden lg:inline"
            }`}
          >
            New Chat
          </span>
        )}
      </button>
    </div>
  );
};

export default NewChatButton;
