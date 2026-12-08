import React from "react";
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
      <div className="flex flex-col items-center bg-[var(--bg-main)] shadow-md rounded-sm py-6 px-5 w-full border border-[var(--border-light)]/40 max-h-[calc(100dvh-2rem)] overflow-y-auto">
        <div className="flex items-center justify-center p-4 bg-[var(--bg-secondary)]/50 border border-[var(--border-light)]/40 rounded-full">
          <Trash2 className="text-red-500" size={21} />
        </div>

        <h2 className="text-[var(--text-main)] font-semibold tracking-wide mt-4 text-md">
          Do you want to delete ?
        </h2>

        <p className="text-xs text-[var(--text-secondary)]/70 mt-2 text-center">
          Are you sure you want to delete this item?
          <br />
          This action cannot be undone.
        </p>

        <div className="flex items-center justify-center gap-4 mt-5 w-full">
          <button
            type="button"
            onClick={handleClose}
            className="w-full cursor-pointer md:w-36 h-10 rounded-sm border border-[var(--border-light)] bg-[var(--text-main)] text-[var(--bg-main)] font-medium text-sm"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirm?.();
              handleClose();
            }}
            className="w-full cursor-pointer md:w-36 h-10 rounded-sm text-white bg-red-500 font-medium text-sm hover:bg-red-600 transition-colors duration-200"
          >
            Delete
          </button>
        </div>
      </div>
    </PopupModal>
  );
}
