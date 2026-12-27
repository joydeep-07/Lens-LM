import React, { useState, useEffect, useRef } from "react";
import {
  MoreVertical,
  MessageSquare,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronUp,
  Clock,
} from "lucide-react";

import api from "../api/axios";
import endpoints from "../api/endpoints";
import DeleteModal from "../components/DeleteModal";
import RenameChat from "./RenameChat";

const INITIAL_VISIBLE_COUNT = 15;

const ChatHistorySkeleton = () => (
  <ul className="space-y-1 py-0.5" aria-hidden="true">
    {Array.from({ length: INITIAL_VISIBLE_COUNT }).map((_, index) => (
      <li
        key={index}
        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg animate-pulse"
      >
        <div
          className="h-3 rounded-md bg-[var(--bg-secondary)]"
          style={{ width: `${80 - index * 9}%` }}
        />
      </li>
    ))}
  </ul>
);

const MobileChatHistory = ({ onSelectChat, selectedChatId = null }) => {
  const [chats, setChats] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [openMenuChatId, setOpenMenuChatId] = useState(null);
  const [chatToDelete, setChatToDelete] = useState(null);
  const [chatToRename, setChatToRename] = useState(null);
  const [isRenameOpen, setIsRenameOpen] = useState(false);

  const menuContainerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const fetchChats = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(endpoints.getChats);
        if (cancelled) return;

        const fetched = (response.data.chats || []).map((chat) => ({
          ...chat,
          id: chat._id || chat.id,
        }));
        setChats(fetched);
      } catch (error) {
        if (!cancelled) {
          console.error("Failed to fetch chat history:", error);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchChats();
    const handleCleared = () => setChats([]);
    window.addEventListener("lenslm:chats-cleared", handleCleared);
    return () => {
      cancelled = true;
      window.removeEventListener("lenslm:chats-cleared", handleCleared);
    };
  }, []);

  useEffect(() => {
    if (!openMenuChatId) return;

    const handleOutsideEvent = (event) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setOpenMenuChatId(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpenMenuChatId(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideEvent);
    document.addEventListener("touchstart", handleOutsideEvent, {
      passive: true,
    });
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideEvent);
      document.removeEventListener("touchstart", handleOutsideEvent);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [openMenuChatId]);

  useEffect(() => {
    setOpenMenuChatId(null);
  }, [selectedChatId]);

  const openRenameFromMenu = (chat, e) => {
    e.stopPropagation();
    setOpenMenuChatId(null);
    setChatToRename(chat);
    setIsRenameOpen(true);
  };

  const closeRenameModal = () => {
    setIsRenameOpen(false);
    setChatToRename(null);
  };

  const handleChatRenamed = (chatId, newTitle) => {
    setChats((prev) =>
      prev.map((chat) =>
        chat.id === chatId ? { ...chat, title: newTitle } : chat,
      ),
    );
    closeRenameModal();
  };

  const promptDeleteChat = (id, e) => {
    e.stopPropagation();
    setOpenMenuChatId(null);
    setChatToDelete(id);
  };

  const confirmDeleteChat = async () => {
    if (!chatToDelete) return;

    const deletedId = chatToDelete;
    try {
      await api.delete(endpoints.deleteChat(deletedId));
      setChats((prev) => {
        const remaining = prev.filter((chat) => chat.id !== deletedId);
        if (selectedChatId === deletedId) {
          onSelectChat?.(remaining[0]?.id ?? null);
        }
        return remaining;
      });
    } catch (error) {
      console.error("Failed to delete chat:", error);
    } finally {
      setChatToDelete(null);
    }
  };

  const toggleMenu = (chatId, e) => {
    e.stopPropagation();
    setOpenMenuChatId((prev) => (prev === chatId ? null : chatId));
  };

  const hasMore = chats.length > INITIAL_VISIBLE_COUNT;
  const visibleChats = showAll ? chats : chats.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <div className="w-full text-[var(--text-main)] space-y-1.5">
      <div className="flex items-center justify-between px-2 py-0.5">
        <span className="text-[11px] flex gap-1.5 items-center uppercase tracking-wider font-semibold text-[var(--text-secondary)]">
          <Clock size={13} strokeWidth={2.5} className="shrink-0" />
          <span>Recent Chats</span>
        </span>
        {!isLoading && chats.length > 0 && (
          <span className="text-[11px] tabular-nums text-[var(--text-muted)]">
            {visibleChats.length}/{chats.length}
          </span>
        )}
      </div>

      {isLoading ? (
        <ChatHistorySkeleton />
      ) : chats.length === 0 ? (
        <div className="py-6 px-2 text-center text-xs text-[var(--text-muted)]">
          No chat history yet
        </div>
      ) : (
        <ul className="space-y-1">
          {visibleChats.map((chat) => {
            const isSelected = selectedChatId === chat.id;
            const isMenuOpen = openMenuChatId === chat.id;
            const displayTitle = chat.title || "Untitled Chat";

            return (
              <li
                key={chat.id}
                onClick={() => onSelectChat?.(chat.id)}
                className={`relative flex h-9 items-center justify-between gap-2 rounded-lg px-2.5 transition-colors duration-150 ease-out cursor-pointer ${
                  isSelected
                    ? "bg-[var(--chat-accent-soft,var(--bg-secondary))] text-[var(--text-primary,var(--text-main))] font-medium"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover,var(--bg-secondary))] hover:text-[var(--text-primary,var(--text-main))]"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2.5">
                  <MessageSquare
                    size={14}
                    className={`shrink-0 ${
                      isSelected
                        ? "text-[var(--chat-accent,var(--google-blue))]"
                        : "text-[var(--icon-muted,var(--text-muted))]"
                    }`}
                  />
                  <span
                    title={displayTitle}
                    className="block flex-1 min-w-0 truncate text-[13px] leading-snug"
                  >
                    {displayTitle}
                  </span>
                </div>

                {isSelected && (
                  <div
                    ref={isMenuOpen ? menuContainerRef : null}
                    className="relative shrink-0"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={(e) => toggleMenu(chat.id, e)}
                      aria-label="Chat options"
                      aria-expanded={isMenuOpen}
                      className={`p-1 rounded-md transition-colors ${
                        isMenuOpen
                          ? "bg-[var(--bg-hover,var(--bg-card))] text-[var(--text-primary,var(--text-main))]"
                          : "text-[var(--icon-muted,var(--text-muted))] hover:bg-[var(--bg-hover,var(--bg-card))] hover:text-[var(--text-primary,var(--text-main))]"
                      }`}
                    >
                      <MoreVertical size={14} />
                    </button>

                    {isMenuOpen && (
                      <div
                        role="menu"
                        style={{ boxShadow: "var(--shadow-popover)" }}
                        className="absolute right-0 top-full mt-1 w-32 rounded-xl border border-[var(--border-subtle,var(--border-light))] bg-[var(--bg-popover,var(--bg-main))] backdrop-blur-xl py-1 z-30 flex flex-col"
                      >
                        <button
                          type="button"
                          role="menuitem"
                          onClick={(e) => openRenameFromMenu(chat, e)}
                          className="w-full px-3 py-2 text-xs text-left text-[var(--text-primary,var(--text-main))] hover:bg-[var(--bg-hover,var(--bg-secondary))] transition-colors flex items-center gap-2"
                        >
                          <Pencil size={13} className="shrink-0 opacity-80" />
                          <span>Rename</span>
                        </button>

                        <div className="my-0.5 border-t border-[var(--border-subtle,var(--border-light))]" />

                        <button
                          type="button"
                          role="menuitem"
                          onClick={(e) => promptDeleteChat(chat.id, e)}
                          className="w-full px-3 py-2 text-xs text-left hover:bg-[var(--bg-hover,var(--bg-secondary))] transition-colors flex items-center gap-2"
                          style={{ color: "var(--google-red)" }}
                        >
                          <Trash2 size={13} className="shrink-0" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {!isLoading && hasMore && (
        <button
          type="button"
          onClick={() => setShowAll((prev) => !prev)}
          className="w-full py-1.5 px-2 mt-0.5 rounded-lg text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-main)] hover:bg-[var(--bg-secondary)]/35 flex items-center justify-center gap-1 transition-colors duration-150 ease-out"
        >
          {showAll ? (
            <>
              <span>Show less</span>
              <ChevronUp size={13} />
            </>
          ) : (
            <>
              <span>Show more ({chats.length - INITIAL_VISIBLE_COUNT})</span>
              <ChevronDown size={13} />
            </>
          )}
        </button>
      )}

      {chatToRename && (
        <RenameChat
          key={chatToRename.id}
          chatId={chatToRename.id}
          currentTitle={chatToRename.title}
          isOpen={isRenameOpen}
          onClose={closeRenameModal}
          onChatRenamed={handleChatRenamed}
        />
      )}

      <DeleteModal
        isOpen={Boolean(chatToDelete)}
        onCancel={() => setChatToDelete(null)}
        onConfirm={confirmDeleteChat}
      />
    </div>
  );
};

export default MobileChatHistory;
