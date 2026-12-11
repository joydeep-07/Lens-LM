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
          className="rounded p-1 text-[var(--text-secondary)] hover:text-[var(--text-main)] transition-colors hover:bg-[var(--bg-secondary)]"
        >
          <Edit3 size={13} strokeWidth={1.8} />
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
          className="relative flex w-full flex-col items-center rounded-sm border border-[var(--border-light)]/40 bg-[var(--bg-main)] px-5 py-6 shadow-2xl max-h-[calc(100dvh-2rem)] overflow-y-auto"
        >
          <div className="flex items-center justify-center rounded-full border border-[var(--border-light)]/40 bg-[var(--bg-card)]/40 p-4">
            <Edit3 className="text-[var(--google-blue)]" size={22} />
          </div>

          <h2
            id="rename-modal-title"
            className="mt-4 text-center text-md font-semibold tracking-wide text-[var(--text-main)]"
          >
            Rename Conversation
          </h2>

          <p className="mt-2 text-center text-xs leading-relaxed text-[var(--text-secondary)]/80">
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
              className="w-full bg-[var(--bg-secondary)]/50 border border-[var(--border-light)]/40 rounded-sm px-3 py-2.5 text-xs text-[var(--text-main)] outline-none focus:border-[var(--google-blue)]/40 transition-colors disabled:opacity-50"
            />
          </div>

          <div className="mt-5 flex w-full items-center justify-between border-t border-[var(--border-light)]/40 pt-4">
            <button
              type="button"
              onClick={handleClose}
              disabled={loading}
              className="h-9 rounded-sm border border-[var(--border-light)]/40 px-4 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSave}
              disabled={loading || !title.trim()}
              className="h-9 rounded-sm bg-[var(--text-main)] px-5 text-xs font-medium text-[var(--bg-main)] transition-opacity hover:opacity-80 disabled:opacity-50 flex items-center gap-1.5"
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
