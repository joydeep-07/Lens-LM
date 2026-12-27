import React, { useEffect, useState } from "react";
import { Edit3, LoaderCircle } from "lucide-react";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import PopupModal from "../components/PopupModal";

export default function RenameChat({
  chatId,
  currentTitle = "",
  onChatRenamed,
  isOpen: externalIsOpen,
  onOpenChange: externalOnOpenChange,
  onClose,
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [title, setTitle] = useState(currentTitle);
  const [loading, setLoading] = useState(false);

  const isControlled = typeof externalIsOpen === "boolean";
  const modalOpen = isControlled ? externalIsOpen : internalOpen;

  useEffect(() => {
    setTitle(currentTitle);
  }, [currentTitle, modalOpen]);

  const setModalOpen = (nextOpen) => {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    if (typeof externalOnOpenChange === "function") {
      externalOnOpenChange(nextOpen);
    }
    if (!nextOpen && typeof onClose === "function") {
      onClose();
    }
  };

  const handleClose = () => {
    setModalOpen(false);
  };

  const handleSave = async () => {
    if (!title.trim() || loading) return;

    try {
      setLoading(true);
      const response = await api.patch(endpoints.renameChat(chatId), {
        title: title.trim(),
      });

      if (response.data.success) {
        if (typeof onChatRenamed === "function") {
          onChatRenamed(chatId, title.trim());
        }
        handleClose();
      }
    } catch (error) {
      console.error("Failed to rename chat:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Only render the standalone trigger when not externally controlled */}
      {!isControlled && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setTitle(currentTitle);
            setModalOpen(true);
          }}
          aria-label="Rename conversation"
          title="Rename conversation"
          className="rounded-lg p-1.5 text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
        >
          <Edit3 size={13} strokeWidth={1.85} />
        </button>
      )}

      {/* Rename popup modal rendered via shared PopupModal */}
      <PopupModal
        title="Rename Conversation"
        ariaLabel="Rename Conversation"
        size="dialog"
        isOpen={modalOpen}
        onOpenChange={setModalOpen}
      >
        <div
          aria-labelledby="rename-modal-title"
          style={{ boxShadow: "var(--shadow-popover)" }}
          className="relative flex w-full max-h-[calc(100dvh-2rem)] flex-col items-center overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] px-5 py-6 backdrop-blur-xl"
        >
          <div className="flex items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--chat-accent-soft)] p-3.5">
            <Edit3 className="text-[var(--chat-accent)]" size={20} strokeWidth={1.9} />
          </div>

          <h2
            id="rename-modal-title"
            className="font-heading mt-4 text-center text-lg font-light tracking-tight text-[var(--text-primary)]"
          >
            Rename Conversation
          </h2>

          <p className="mt-2 text-center text-xs leading-relaxed text-[var(--text-muted)]">
            Enter a new title for your conversation below.
          </p>

          <div className="mt-4 w-full">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && title.trim() && !loading) {
                  handleSave();
                }
              }}
              placeholder="Conversation title..."
              autoFocus
              disabled={loading}
              className="w-full rounded-lg border border-[var(--border-light)] bg-[var(--bg-main)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)] transition-colors focus:border-[var(--border-strong)] disabled:opacity-50"
            />
          </div>

          <div className="mt-5 flex w-full items-center justify-between gap-2.5 border-t border-[var(--border-subtle)] pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="h-9 cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] px-4 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] active:scale-[0.98] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={loading || !title.trim()}
              className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-5 text-xs font-medium text-[var(--main)] shadow-sm transition-all hover:opacity-90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && <LoaderCircle size={13} className="animate-spin" />}
              Save
            </button>
          </div>
        </div>
      </PopupModal>
    </>
  );
}
