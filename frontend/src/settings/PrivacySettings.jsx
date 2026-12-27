import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Download,
  FileText,
  LoaderCircle,
  Trash2,
  UserX,
} from "lucide-react";
import { toast } from "sonner";
import ToggleSwitch from "../components/ToggleSwitch";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { logoutSuccess } from "../redux/authSlice";
import useUserSettings from "../hooks/useUserSettings";
import { formatDate } from "../utils/dateFormatter";
import {
  ConfirmActionDialog,
  SettingsGroup,
  SettingsRow,
  SettingsSectionLayout,
} from "./components/SettingsPrimitives";

const PrivacySettings = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { settings, saving, updateSetting } = useUserSettings();
  const privacy = settings.privacy;

  const [exporting, setExporting] = useState(false);

  // Uploaded documents manager
  const [files, setFiles] = useState([]);
  const [filesLoading, setFilesLoading] = useState(true);
  const [filesError, setFilesError] = useState("");
  const [fileToDelete, setFileToDelete] = useState(null);
  const [deletingFile, setDeletingFile] = useState(false);

  // Clear all chats confirmation
  const [isClearOpen, setIsClearOpen] = useState(false);
  const [clearingChats, setClearingChats] = useState(false);
  const [clearError, setClearError] = useState("");

  // Delete account confirmation
  const [isDeleteAccountOpen, setIsDeleteAccountOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState("");

  const fetchUploadedFiles = useCallback(async () => {
    setFilesLoading(true);
    setFilesError("");
    try {
      const response = await api.get(endpoints.getAllFiles);
      setFiles(Array.isArray(response.data?.files) ? response.data.files : []);
    } catch (error) {
      setFilesError(error.message || "Unable to load uploaded documents.");
    } finally {
      setFilesLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get(endpoints.getAllFiles)
      .then((response) => {
        if (!cancelled) {
          setFiles(
            Array.isArray(response.data?.files) ? response.data.files : [],
          );
          setFilesError("");
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setFilesError(error.message || "Unable to load uploaded documents.");
        }
      })
      .finally(() => {
        if (!cancelled) setFilesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleExportConversations = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const response = await api.get(endpoints.exportChats, {
        responseType: "blob",
      });
      const blob = new Blob([response.data], { type: "application/json" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `lens-lm-chats-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Conversations exported successfully.");
    } catch (error) {
      toast.error(error.message || "Unable to export conversations.");
    } finally {
      setExporting(false);
    }
  };

  const handleClearAllChats = async () => {
    setClearingChats(true);
    setClearError("");
    try {
      const response = await api.delete(endpoints.clearAllChats);
      const count = response.data?.deletedCount ?? 0;
      setFiles([]);
      setIsClearOpen(false);
      window.dispatchEvent(new CustomEvent("lenslm:chats-cleared"));
      toast.success(
        count === 0
          ? "No conversations to clear."
          : `Deleted ${count} conversation${count === 1 ? "" : "s"}.`,
      );
    } catch (error) {
      setClearError(error.message || "Failed to delete conversations.");
    } finally {
      setClearingChats(false);
    }
  };

  const handleDeleteFile = async () => {
    if (!fileToDelete) return;
    setDeletingFile(true);
    try {
      await api.delete(
        endpoints.deleteFile(fileToDelete.chatId, fileToDelete.id),
      );
      setFiles((prev) => prev.filter((f) => f.id !== fileToDelete.id));
      window.dispatchEvent(
        new CustomEvent("lenslm:file-deleted", {
          detail: { chatId: fileToDelete.chatId, fileId: fileToDelete.id },
        }),
      );
      toast.success(`Deleted "${fileToDelete.originalName}".`);
      setFileToDelete(null);
    } catch (error) {
      toast.error(error.message || "Failed to delete document.");
    } finally {
      setDeletingFile(false);
    }
  };

  const handleDeleteAccount = async ({ password, confirmation }) => {
    setDeletingAccount(true);
    setDeleteAccountError("");
    try {
      await api.delete(endpoints.deleteAccount, {
        data: { password, confirmation },
      });
      setIsDeleteAccountOpen(false);
      window.dispatchEvent(new CustomEvent("close-popup-modal"));
      dispatch(logoutSuccess());
      toast.success("Your account has been permanently deleted.");
      navigate("/", { replace: true });
    } catch (error) {
      setDeleteAccountError(
        error.message || "Unable to delete your account. Please try again.",
      );
    } finally {
      setDeletingAccount(false);
    }
  };

  return (
    <SettingsSectionLayout
      title="Privacy & Data"
      description="Control conversation storage, export your history, manage uploaded files, or remove your account."
      saving={saving}
    >
      <SettingsGroup title="Chat History & Export">
        <SettingsRow
          title="Save chat history"
          description="When turned off, new conversations and messages will not be saved to your account. Existing saved conversations are kept."
          control={
            <ToggleSwitch
              checked={privacy.saveChatHistory !== false}
              onChange={(val) =>
                updateSetting("privacy", "saveChatHistory", val)
              }
            />
          }
        />

        <SettingsRow
          title="Export conversations"
          description="Download all of your saved conversations as a JSON file."
          stackOnMobile
          control={
            <button
              type="button"
              disabled={exporting}
              onClick={handleExportConversations}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-1.5 text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50"
            >
              {exporting ? (
                <LoaderCircle size={13} className="animate-spin" />
              ) : (
                <Download size={13} />
              )}
              {exporting ? "Exporting..." : "Export JSON"}
            </button>
          }
        />

        <SettingsRow
          title="Clear all chats"
          description="Permanently delete every conversation, message, and attached document from your account."
          stackOnMobile
          control={
            <button
              type="button"
              onClick={() => {
                setClearError("");
                setIsClearOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--google-red)]/35 bg-[var(--google-red)]/10 px-3.5 py-1.5 text-xs font-medium text-[var(--google-red)] transition-colors hover:bg-[var(--google-red)]/15"
            >
              <Trash2 size={13} />
              Clear All
            </button>
          }
        />
      </SettingsGroup>

      <SettingsGroup
        title="Uploaded Documents"
        description="View and remove files uploaded across your saved conversations."
      >
        {filesLoading ? (
          <div className="flex items-center justify-center gap-2 py-6 text-xs text-[var(--text-muted)]">
            <LoaderCircle size={14} className="animate-spin" />
            Loading uploaded documents...
          </div>
        ) : filesError ? (
          <div className="flex items-center justify-between gap-3 py-4 text-xs text-[var(--google-red)]">
            <span>{filesError}</span>
            <button
              type="button"
              onClick={fetchUploadedFiles}
              className="cursor-pointer rounded-full border border-[var(--border-subtle)] px-3 py-1 text-[11px] text-[var(--text-primary)] hover:bg-[var(--bg-hover)]"
            >
              Retry
            </button>
          </div>
        ) : files.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-6 text-center">
            <FileText size={18} className="mb-1.5 text-[var(--icon-muted)]" />
            <p className="text-xs font-medium text-[var(--text-secondary)]">
              No uploaded documents
            </p>
            <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
              Documents attached inside your chats will appear here.
            </p>
          </div>
        ) : (
          <div className="max-h-64 divide-y divide-[var(--border-subtle)]/55 overflow-y-auto">
            {files.map((file) => (
              <div
                key={`${file.chatId}-${file.id}`}
                className="flex items-center justify-between gap-3 py-3 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <FileText
                    size={15}
                    className="shrink-0 text-[var(--icon-muted)]"
                  />
                  <div className="min-w-0">
                    <p
                      title={file.originalName}
                      className="truncate font-medium text-[var(--text-primary)]"
                    >
                      {file.originalName}
                    </p>
                    <p className="truncate text-[11px] text-[var(--text-muted)]">
                      {file.chatTitle}
                      {file.size ? ` · ${(file.size / 1024).toFixed(1)} KB` : ""}
                      {file.uploadedAt ? ` · ${formatDate(file.uploadedAt)}` : ""}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setFileToDelete(file)}
                  title={`Delete ${file.originalName}`}
                  aria-label={`Delete ${file.originalName}`}
                  className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--google-red)]"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </SettingsGroup>

      <SettingsGroup title="Danger Zone">
        <SettingsRow
          title="Delete account"
          description="Permanently delete your Lens LM account, conversations, uploaded documents, rules, and preferences. This cannot be undone."
          stackOnMobile
          control={
            <button
              type="button"
              onClick={() => {
                setDeleteAccountError("");
                setIsDeleteAccountOpen(true);
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--google-red)] px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition-opacity hover:opacity-90"
            >
              <UserX size={13} />
              Delete Account
            </button>
          }
        />
      </SettingsGroup>

      {/* Clear All Chats Confirmation */}
      <ConfirmActionDialog
        isOpen={isClearOpen}
        title="Clear all conversations?"
        description="This will permanently delete all of your saved conversations, messages, indexed embeddings, and attached files. This action cannot be undone."
        confirmLabel="Delete All Chats"
        confirmPhrase="DELETE"
        loading={clearingChats}
        error={clearError}
        onCancel={() => setIsClearOpen(false)}
        onConfirm={handleClearAllChats}
      />

      {/* Delete Single Document Confirmation */}
      <ConfirmActionDialog
        isOpen={Boolean(fileToDelete)}
        title="Delete document?"
        description={
          fileToDelete
            ? `Permanently delete "${fileToDelete.originalName}" and its indexed content from "${fileToDelete.chatTitle}"?`
            : ""
        }
        confirmLabel="Delete File"
        loading={deletingFile}
        onCancel={() => setFileToDelete(null)}
        onConfirm={handleDeleteFile}
      />

      {/* Permanent Account Deletion Confirmation */}
      <ConfirmActionDialog
        isOpen={isDeleteAccountOpen}
        title="Permanently delete account?"
        description="Your account, all conversations, uploaded documents, saved rules, and preferences will be permanently erased. This action is irreversible."
        confirmLabel="Delete Forever"
        confirmPhrase="DELETE"
        requirePassword
        loading={deletingAccount}
        error={deleteAccountError}
        onCancel={() => setIsDeleteAccountOpen(false)}
        onConfirm={handleDeleteAccount}
      />
    </SettingsSectionLayout>
  );
};

export default PrivacySettings;
