import { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  MessageSquare,
  MoreVertical,
  Pencil,
  Pin,
  Trash2,
  Clock,
  Share2,
  Copy,
  RotateCw,
  Volume2,
  ChevronRight,
  FileText,
} from "lucide-react";

import SegmentedControl from "../components/SegmentedControl";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import RenderText from "../components/RenderText";
import DeleteModal from "../components/DeleteModal";
import RenameChat from "./RenameChat";
import { formatDate } from "../utils/dateFormatter";
import LazyImage from "../components/LazyImage";

const ChatHistory = ({ onResumeChat }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTab, setFilterTab] = useState("All");
  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);

  const [activeChatData, setActiveChatData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // State to manage the delete confirmation modal, dropdown menu & rename modal
  const [chatToDelete, setChatToDelete] = useState(null);
  const [openMenuChatId, setOpenMenuChatId] = useState(null);
  const [chatToRename, setChatToRename] = useState(null);
  const [isRenameOpen, setIsRenameOpen] = useState(false);
  const menuContainerRef = useRef(null);

  useEffect(() => {
    if (!openMenuChatId) return undefined;

    const handleOutside = (event) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target)
      ) {
        setOpenMenuChatId(null);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setOpenMenuChatId(null);
      }
    };

    document.addEventListener("pointerdown", handleOutside);
    window.addEventListener("keydown", handleEscape, true);
    return () => {
      document.removeEventListener("pointerdown", handleOutside);
      window.removeEventListener("keydown", handleEscape, true);
    };
  }, [openMenuChatId]);

  // Fetch all chats for the logged-in user on mount
  useEffect(() => {
    const fetchChats = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(endpoints.getChats);
        const fetchedChats = (response.data.chats || []).map((chat) => ({
          ...chat,
          id: chat._id || chat.id,
          pinned: chat.pinned ?? false,
          messages: chat.messages || [],
          files: chat.files || chat.sources || [],
        }));
        setChats(fetchedChats);
        if (fetchedChats.length > 0) {
          setSelectedChat(fetchedChats[0].id);
        }
      } catch (error) {
        console.error("Failed to fetch chats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchChats();

    const handleCleared = () => {
      setChats([]);
      setSelectedChat(null);
      setActiveChatData(null);
    };
    window.addEventListener("lenslm:chats-cleared", handleCleared);
    return () => {
      window.removeEventListener("lenslm:chats-cleared", handleCleared);
    };
  }, []);

  // Fetch full single chat data when selectedChat changes
  useEffect(() => {
    if (!selectedChat) {
      setActiveChatData(null);
      return;
    }

    const fetchSingleChat = async () => {
      try {
        const response = await api.get(endpoints.getChat(selectedChat));
        const chat = response.data.chat;
        setActiveChatData({
          ...chat,
          id: chat._id || chat.id,
          messages: chat.messages || [],
          files: chat.files || chat.sources || [],
        });
      } catch (error) {
        console.error("Failed to fetch chat details:", error);
      }
    };

    fetchSingleChat();
  }, [selectedChat]);

  // Toggle pin
  const togglePin = async (id, e) => {
    e.stopPropagation();

    // Optimistic update
    setChats((prevChats) =>
      prevChats.map((chat) =>
        chat.id === id ? { ...chat, pinned: !chat.pinned } : chat,
      ),
    );
    try {
      await api.patch(endpoints.pinChat(id));
    } catch (error) {
      console.error("Failed to pin/unpin chat:", error);
      // Revert on failure
      setChats((prevChats) =>
        prevChats.map((chat) =>
          chat.id === id ? { ...chat, pinned: !chat.pinned } : chat,
        ),
      );
    }
  };

  // Trigger modal open instead of immediate deletion
  const promptDeleteChat = (id, e) => {
    e.stopPropagation();
    setChatToDelete(id);
  };

  // Actual delete chat execution after confirmation
  const confirmDeleteChat = async () => {
    if (!chatToDelete) return;

    try {
      await api.delete(endpoints.deleteChat(chatToDelete));
      setChats((prevChats) => {
        const remaining = prevChats.filter((chat) => chat.id !== chatToDelete);

        if (selectedChat === chatToDelete) {
          setSelectedChat(remaining[0]?.id ?? null);
        }

        return remaining;
      });
    } catch (error) {
      console.error("Failed to delete chat:", error);
    } finally {
      setChatToDelete(null);
    }
  };

  // Search by title or any message
  const filteredChats = chats.filter((chat) => {
    const query = searchQuery.toLowerCase().trim();

    const matchesTitle = chat.title?.toLowerCase().includes(query) ?? false;

    const matchesMessages =
      chat.messages?.some((message) =>
        message.content?.toLowerCase().includes(query),
      ) ?? false;

    const matchesSearch = matchesTitle || matchesMessages;

    if (filterTab === "Pinned") {
      return matchesSearch && chat.pinned;
    }

    return matchesSearch;
  });

  // Get the first user message for the sidebar preview
  const getFirstUserMessage = (chat) => {
    return (
      chat.messages?.find((message) => message.role === "user")?.content ??
      "No messages yet"
    );
  };

  // Export complete conversation
  const exportTranscript = () => {
    if (!activeChatData) return;

    const transcript = activeChatData.messages
      .map((message) => {
        const sender = message.role === "user" ? "You" : "Assistant";

        return `[${message.time ?? ""}] ${sender}:\n${message.content}`;
      })
      .join("\n\n");

    const blob = new Blob([transcript], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${activeChatData.title
      .replace(/[^a-z0-9]/gi, "-")
      .toLowerCase()}-transcript.txt`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  // Handler to update title in state after successful rename
  const handleChatRenamed = (chatId, newTitle) => {
    setChats((prevChats) =>
      prevChats.map((chat) =>
        chat.id === chatId ? { ...chat, title: newTitle } : chat,
      ),
    );

    if (activeChatData && activeChatData.id === chatId) {
      setActiveChatData((prev) => ({ ...prev, title: newTitle }));
    }
  };

  return (
    <div
      style={{ boxShadow: "var(--shadow-popover)" }}
      className="relative flex h-[min(37.5rem,calc(100dvh-1.75rem))] w-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] sm:h-[min(37.5rem,calc(100dvh-3rem))] md:flex-row"
    >
      {/* LEFT PANEL */}
      <aside className="flex max-h-[38%] min-h-0 w-full shrink-0 flex-col border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 select-none md:max-h-none md:w-72 md:border-r md:border-b-0 lg:w-80">
        {/* Header */}
        <div className="space-y-3 p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-heading text-[18px] font-light tracking-tight text-[var(--text-primary)]">
              Chat History
            </span>

            <SegmentedControl
              options={["All", "Pinned"]}
              value={filterTab}
              onChange={setFilterTab}
              layoutId="chatHistoryFilterPill"
            />
          </div>

          {/* Search */}
          <div>
            <div className="flex items-center gap-2 rounded-lg border border-[var(--border-light)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-secondary)] transition-colors focus-within:border-[var(--border-strong)]">
              <Search size={14} className="shrink-0 text-[var(--icon-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search chats..."
                className="w-full border-none bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              />
            </div>
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 min-h-0 overflow-y-auto px-2 py-2 space-y-1">
          {isLoading ? (
            <div className="text-center py-12 text-xs text-[var(--text-muted)]">
              Loading chats...
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="text-center py-12 text-xs text-[var(--text-muted)]">
              No conversations found
            </div>
          ) : (() => {
            const pinnedChats = filteredChats.filter((c) => c.pinned);
            const unpinnedChats = filteredChats.filter((c) => !c.pinned);
            const showSections =
              filterTab === "All" &&
              pinnedChats.length > 0 &&
              unpinnedChats.length > 0;

            const renderChatItem = (chat) => {
              const isSelected = selectedChat === chat.id;
              const isMenuOpen = openMenuChatId === chat.id;
              return (
                <div
                  key={chat.id}
                  onClick={() => setSelectedChat(chat.id)}
                  className={`group relative flex cursor-pointer flex-col gap-1 rounded-lg p-2.5 text-left transition-colors ${
                    isMenuOpen ? "z-30" : "z-10"
                  } ${
                    isSelected
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeChatSlideIndicator"
                      className="absolute inset-0 z-0 rounded-lg bg-[var(--chat-accent-soft)]/50"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 30,
                      }}
                    />
                  )}

                  <div className="relative z-10 flex items-center justify-between gap-1.5">
                    <div className="flex min-w-0 flex-1 items-center gap-1.5">
                      {chat.pinned && (
                        <Pin
                          size={11}
                          className="shrink-0 text-[var(--google-yellow)]"
                          aria-label="Pinned"
                        />
                      )}
                      <span className="truncate text-xs font-medium text-[var(--text-primary)]">
                        {chat.title}
                      </span>
                    </div>

                    {/* Vertical 3-dot Menu Trigger & Smooth Dropdown (Pin -> Rename -> Delete) */}
                    <div
                      ref={isMenuOpen ? menuContainerRef : null}
                      className="relative shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuChatId((prev) =>
                            prev === chat.id ? null : chat.id,
                          );
                        }}
                        aria-label="Chat options"
                        aria-expanded={isMenuOpen}
                        aria-haspopup="menu"
                        className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg transition-all hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)] ${
                          isMenuOpen
                            ? "bg-[var(--bg-hover)] text-[var(--icon-primary)] opacity-100"
                            : isSelected
                              ? "text-[var(--icon-primary)] opacity-85 hover:opacity-100"
                              : "text-[var(--icon-muted)] opacity-60 group-hover:opacity-100"
                        }`}
                      >
                        <MoreVertical size={14} />
                      </button>

                      <AnimatePresence>
                        {isMenuOpen && (
                          <motion.div
                            key={`chat-menu-${chat.id}`}
                            role="menu"
                            aria-label={`Actions for ${chat.title}`}
                            initial={{
                              opacity: 0,
                              y: -6,
                              scale: 0.94,
                              filter: "blur(4px)",
                            }}
                            animate={{
                              opacity: 1,
                              y: 0,
                              scale: 1,
                              filter: "blur(0px)",
                            }}
                            exit={{
                              opacity: 0,
                              y: -4,
                              scale: 0.95,
                              filter: "blur(3px)",
                            }}
                            transition={{
                              duration: 0.2,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            style={{ boxShadow: "var(--shadow-popover)" }}
                            className="absolute top-full right-0 z-50 mt-1.5 w-36 origin-top-right overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] p-1 backdrop-blur-xl will-change-[transform,opacity,filter]"
                          >
                            {/* 1. Pin / Unpin */}
                            <button
                              type="button"
                              role="menuitem"
                              onClick={(e) => {
                                togglePin(chat.id, e);
                                setOpenMenuChatId(null);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
                            >
                              <Pin
                                size={13}
                                className={
                                  chat.pinned
                                    ? "shrink-0 text-[var(--google-yellow)]"
                                    : "shrink-0 text-[var(--icon-muted)]"
                                }
                              />
                              <span>{chat.pinned ? "Unpin" : "Pin"}</span>
                            </button>

                            {/* 2. Rename */}
                            <button
                              type="button"
                              role="menuitem"
                              onClick={(e) => {
                                e.stopPropagation();
                                setOpenMenuChatId(null);
                                setChatToRename(chat);
                                setIsRenameOpen(true);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)]"
                            >
                              <Pencil
                                size={13}
                                className="shrink-0 text-[var(--icon-muted)]"
                              />
                              <span>Rename</span>
                            </button>

                            <div className="my-1 border-t border-[var(--border-subtle)]" />

                            {/* 3. Delete */}
                            <button
                              type="button"
                              role="menuitem"
                              onClick={(e) => {
                                setOpenMenuChatId(null);
                                promptDeleteChat(chat.id, e);
                              }}
                              className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium text-[var(--google-red)] transition-colors hover:bg-[var(--google-red)]/10"
                            >
                              <Trash2 size={13} className="shrink-0" />
                              <span>Delete</span>
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between pt-1 text-[10px] text-[var(--text-muted)]">
                    <span className="flex items-center gap-1">
                      <Clock size={10} />
                      {chat.date
                        ? formatDate(chat.date)
                        : chat.updatedAt
                          ? formatDate(chat.updatedAt)
                          : null}
                    </span>
                  </div>
                </div>
              );
            };

            return (
              <>
                {pinnedChats.length > 0 && (
                  <>
                    {showSections && (
                      <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] px-1 pt-1 pb-0.5 select-none">
                        Pinned
                      </p>
                    )}
                    {pinnedChats.map(renderChatItem)}
                  </>
                )}
                {unpinnedChats.length > 0 && (
                  <>
                    {showSections && (
                      <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] px-1 pt-2 pb-0.5 select-none">
                        Recent
                      </p>
                    )}
                    {unpinnedChats.map(renderChatItem)}
                  </>
                )}
              </>
            );
          })()}
        </div>
      </aside>

      {/* RIGHT PANEL */}
      <main className="flex-1 min-w-0 min-h-0 flex flex-col relative bg-[var(--bg-main)]">
        {activeChatData ? (
          <>
            {/* Conversation Header */}
            <header className="flex shrink-0 items-center justify-between gap-4 border-b border-[var(--border-subtle)] px-4 py-3 sm:px-6 sm:py-3.5">
              <div className="flex min-w-0 items-center gap-2.5">
                <LazyImage
                  src="./logo.svg"
                  width={22}
                  height={22}
                  className="h-5.5 w-5.5 shrink-0"
                  alt=""
                />
                <h2 className="font-heading truncate text-[18px] font-light tracking-tight text-[var(--text-primary)]">
                  {activeChatData.title}
                </h2>
              </div>
            </header>

            {/* ATTACHED DOCUMENTS / SOURCES BAR */}
            {activeChatData.files && activeChatData.files.length > 0 && (
              <div className="flex shrink-0 items-center gap-2 overflow-x-auto border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/35 px-4 py-2.5 sm:px-6">
                <span className="shrink-0 text-[10.5px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Attached Sources
                </span>
                <div className="flex items-center gap-2">
                  {activeChatData.files.map((file, fIdx) => (
                    <div
                      key={file._id || fIdx}
                      className="flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                    >
                      <FileText
                        size={12}
                        className="text-[var(--chat-accent)]"
                      />
                      <span className="max-w-[150px] truncate">
                        {file.originalName || file.name || "Document"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* COMPLETE CHAT HISTORY */}
            <section className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5">
              <div className="flex flex-col gap-6 py-1">
                {activeChatData.messages?.map((message, index) => {
                  const isUser = message.role === "user";

                  return (
                    <motion.div
                      key={
                        message._id ??
                        message.id ??
                        `${activeChatData.id}-${index}`
                      }
                      initial={{
                        opacity: 0,
                        y: 6,
                      }}
                      animate={{
                        opacity: 1,
                        y: 0,
                      }}
                      transition={{
                        duration: 0.2,
                      }}
                      className={`flex flex-col ${
                        isUser ? "items-end" : "items-start"
                      }`}
                    >
                      {isUser ? (
                        <div className="max-w-[85%] rounded-3xl rounded-tr-md border border-[var(--border-subtle)] bg-[var(--bg-bubble-user)] px-4 py-2.5 text-[14.5px] leading-relaxed text-[var(--text-primary)] shadow-xs sm:max-w-[76%]">
                          <p className="break-words whitespace-pre-wrap">
                            {message.content}
                          </p>
                        </div>
                      ) : (
                        <div className="flex w-full items-start gap-3">
                          <img
                            src="./logo.svg"
                            alt=""
                            aria-hidden="true"
                            className="mt-1 hidden h-5 w-5 shrink-0 object-contain sm:block"
                          />
                          <div className="min-w-0 flex-1">
                            <RenderText text={message.content} />

                            <div className="-ml-1.5 mt-2 flex h-7 items-center gap-1">
                              <button
                                onClick={() =>
                                  navigator.clipboard.writeText(message.content)
                                }
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
                                title="Copy"
                                aria-label="Copy message text"
                              >
                                <Copy size={14} />
                              </button>
                              <button
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
                                title="Regenerate"
                                aria-label="Regenerate response"
                              >
                                <RotateCw size={14} />
                              </button>
                              <button
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
                                title="Listen"
                                aria-label="Listen to message"
                              >
                                <Volume2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </section>

            {/* Footer */}
            <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-[var(--border-subtle)] px-4 py-3 sm:px-6 sm:py-3.5">
              <button
                onClick={exportTranscript}
                className="flex cursor-pointer items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              >
                <Share2 size={14} />
                Export Transcript
              </button>

              <button
                onClick={() => {
                  if (activeChatData && typeof onResumeChat === "function") {
                    onResumeChat(activeChatData.id);
                  }
                }}
                className="flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-4 py-2 text-xs font-medium text-[var(--main)] shadow-sm transition-all hover:opacity-90 active:scale-[0.98]"
              >
                Resume Chat
                <ChevronRight size={14} />
              </button>
            </footer>
          </>
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center p-12 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/60">
              <MessageSquare
                size={22}
                className="text-[var(--icon-muted)]"
              />
            </div>

            <h3 className="font-heading text-lg font-light tracking-tight text-[var(--text-primary)]">
              No conversation selected
            </h3>

            <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--text-muted)]">
              Choose a conversation from the sidebar to view its complete
              history.
            </p>
          </div>
        )}
      </main>

      {/* Controlled Rename Conversation Modal */}
      {chatToRename && (
        <RenameChat
          key={chatToRename.id}
          chatId={chatToRename.id}
          currentTitle={chatToRename.title}
          isOpen={isRenameOpen}
          onClose={() => {
            setIsRenameOpen(false);
            setChatToRename(null);
          }}
          onChatRenamed={(id, newTitle) => {
            handleChatRenamed(id, newTitle);
            setIsRenameOpen(false);
            setChatToRename(null);
          }}
        />
      )}

      {/* Delete Confirmation Modal Component */}
      <DeleteModal
        isOpen={Boolean(chatToDelete)}
        onCancel={() => setChatToDelete(null)}
        onConfirm={confirmDeleteChat}
      />
    </div>
  );
};

export default ChatHistory;
