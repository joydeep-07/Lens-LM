import { Trash2 } from "lucide-react";
import PopupModal from "./PopupModal";

export default function DeleteModal({ isOpen, onCancel, onConfirm }) {
  const handleClose = () => {
    onCancel?.();
  };

  return (
    <PopupModal
      title="Delete Confirmation"
      ariaLabel="Delete confirmation dialog"
      size="dialog"
      isOpen={Boolean(isOpen)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onCancel?.();
        }
      }}
    >
      <div
        style={{ boxShadow: "var(--shadow-popover)" }}
        className="flex w-full max-h-[calc(100dvh-2rem)] flex-col items-center overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] px-5 py-6 backdrop-blur-xl"
      >
        <div className="flex items-center justify-center rounded-full border border-[var(--google-red)]/20 bg-[var(--google-red)]/10 p-3.5">
          <Trash2 className="text-[var(--google-red)]" size={20} strokeWidth={1.9} />
        </div>

        <h2 className="font-heading mt-4 text-center text-lg font-light tracking-tight text-[var(--text-primary)]">
          Delete this item?
        </h2>

        <p className="mt-2 max-w-xs text-center text-xs leading-relaxed text-[var(--text-muted)]">
          Are you sure you want to delete this item? This action cannot be
          undone.
        </p>

        <div className="mt-6 flex w-full items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={handleClose}
            className="h-10 w-full cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] active:scale-[0.98] md:w-36"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              handleClose();
            }}
            className="h-10 w-full cursor-pointer rounded-full bg-[var(--google-red)] text-xs font-medium text-white shadow-sm transition-opacity hover:opacity-90 active:scale-[0.98] md:w-36"
          >
            Delete
          </button>
        </div>
      </div>
    </PopupModal>
  );
}
