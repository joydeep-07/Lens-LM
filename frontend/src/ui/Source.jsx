// src/ui/Source.jsx
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Logs, Plus, Upload, X } from "lucide-react";
import EmptySource from "./EmptySource";
import QrCode from "./QrCode";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import LazyImage from "../components/LazyImage";

const Source = ({ chatId, onChatCreated, files, setFiles }) => {
  const fileInputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleFiles = async (selectedFiles) => {
    const newFilesArray = Array.from(selectedFiles);
    if (newFilesArray.length === 0) return;

    try {
      setIsUploading(true);
      let activeChatId = chatId;

      if (!activeChatId) {
        const createRes = await api.post(endpoints.createChat, {
          title: newFilesArray[0].name.slice(0, 30),
        });
        activeChatId = createRes.data.chat.id;
        if (onChatCreated) {
          onChatCreated(activeChatId);
        }
      }

      const formData = new FormData();
      newFilesArray.forEach((file) => {
        formData.append("files", file);
      });

      const response = await api.post(
        endpoints.uploadFiles(activeChatId),
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

      const uploadedFiles = response.data.files || newFilesArray;
      setFiles((prevFiles) => [...prevFiles, ...uploadedFiles]);
    } catch (error) {
      console.error("Failed to upload files:", error);
      alert(
        error.response?.data?.message ||
          "Failed to upload files. Please try again.",
      );
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  };

  const removeFile = async (fileId, indexToRemove) => {
    try {
      if (fileId && chatId) {
        await api.delete(endpoints.deleteFile(chatId, fileId));
      }
      setFiles((prevFiles) =>
        prevFiles.filter((_, index) => index !== indexToRemove),
      );
    } catch (error) {
      console.error("Failed to delete file:", error);
      alert("Failed to delete file from server.");
    }
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return "./icons.svg";
    const extension = fileName.split(".").pop().toLowerCase();

    if (["doc", "docx"].includes(extension)) return "./word.svg";
    if (["pdf"].includes(extension)) return "./pdf.svg";
    if (["xls", "xlsx", "csv"].includes(extension)) return "./excel.svg";
    if (["jpg", "png", "jpeg"].includes(extension)) return "./image.svg";
    if (["js", "jsx", "py", "html", "css"].includes(extension))
      return "./code.svg";

    return "./icons.svg";
  };

  const isEmpty = files.length === 0 && !isUploading;

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setIsDragging(false);
        }
      }}
      onDrop={handleDrop}
      className="relative flex h-full w-full flex-col overflow-hidden bg-transparent text-[var(--text-primary)]"
    >
      {/* Sources Header - aligned vertically with Chat Header */}
      <header className="relative z-20 hidden shrink-0 items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2.5 sm:px-5 sm:pt-3.5 md:flex">
        <div className="flex min-h-[38px] items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--chat-accent-soft)] text-[var(--chat-accent)]">
            <Logs size={15} strokeWidth={1.9} />
          </span>
          <h2 className="font-heading text-[19px] font-light tracking-tight text-[var(--text-primary)] sm:text-[20px]">
            Sources
          </h2>
          {files.length > 0 && (
            <span className="rounded-full bg-[var(--chat-accent-soft)] px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[var(--chat-accent)]">
              {files.length}
            </span>
          )}
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-hover)]">
          <QrCode />
        </div>
      </header>

      {/* Hidden File Input */}
      <input
        id="source-file-input"
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.txt,.doc,.docx,.md,.csv,.xls,.xlsx,.jpg,.png,.js,.py,.jsx,.html,.css"
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />

      {/* Middle Scrollable Area: Empty Hero vs Added Files */}
      <div className="relative z-10 min-h-0 flex-1 overflow-y-auto px-3.5 pt-2 pb-4 sm:px-4">
        <AnimatePresence mode="wait" initial={false}>
          {isEmpty ? (
            <EmptySource key="empty-source" />
          ) : (
            <motion.div
              key="source-list"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="space-y-2.5"
            >
              <div className="flex items-center justify-between px-1.5 pt-1">
                <h3 className="text-[11px] font-medium tracking-wider text-[var(--text-muted)] uppercase">
                  Added files
                </h3>
                {files.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setFiles([])}
                    className="cursor-pointer rounded-full px-2.5 py-0.5 text-[11.5px] font-medium text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  >
                    Clear list
                  </button>
                )}
              </div>

              <AnimatePresence initial={false}>
                {files.map((file, index) => {
                  const fileName =
                    file.originalName || file.name || "Untitled File";
                  const fileSize = file.size
                    ? `${(file.size / 1024).toFixed(1)} KB`
                    : "";
                  const fileId = file._id || file.id;

                  return (
                    <motion.div
                      key={fileId || `${fileName}-${index}`}
                      layout
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: "easeOut" }}
                      className="group flex items-center gap-3 rounded-sm border border-[var(--border-subtle)]/50 bg-[var(--bg-input)]/85 p-2.5 backdrop-blur-md transition-colors"
                    >
                      <div className="flex shrink-0 items-center justify-center">
                        <LazyImage
                          src={getFileIcon(fileName)}
                          width={22}
                          height={22}
                          className="h- w- object-contain"
                          alt=""
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p
                          title={fileName}
                          className="truncate text-[13.5px] font-medium tracking-[-0.005em] text-[var(--text-primary)]"
                        >
                          {fileName}
                        </p>

                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                          {fileSize && (
                            <span className="tabular-nums">{fileSize}</span>
                          )}
                          {fileSize && (
                            <span className="h-1 w-1 rounded-full bg-[var(--text-muted)]/45" />
                          )}
                          <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]" />
                            Ready
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        title={`Remove ${fileName}`}
                        aria-label={`Remove ${fileName}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          removeFile(fileId, index);
                        }}
                        className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--google-red)] active:scale-95"
                      >
                        <X size={15} strokeWidth={1.85} />
                      </button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {/* Upload Loader State */}
              {isUploading && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 rounded-sm border border-[var(--border-subtle)] bg-[var(--bg-input)]/85 p-2.5 backdrop-blur-md"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--chat-accent-soft)] text-[var(--chat-accent)]">
                    <Loader2 size={17} className="animate-spin" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-[var(--text-primary)]">
                      Uploading files...
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                      Indexing content for answers
                    </p>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Floating Upload Capsule (aligned symmetrically with LHS ChatInput) */}
      <div className="relative z-20 shrink-0 px-3 pt-1 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-5">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          style={{
            borderRadius: "var(--radius-pill)",
            boxShadow: "var(--shadow-input)",
          }}
          className={`group flex min-h-[58px] w-full cursor-pointer items-center gap-2.5 border px-2.5 py-2 text-left backdrop-blur-xl transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-[60px] sm:px-3 ${
            isDragging
              ? "border-dashed border-[var(--chat-accent)] bg-[var(--chat-accent-soft)]"
              : "border-[var(--border-subtle)]/50 bg-[var(--bg-input)]"
          }`}
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-hover)] text-[var(--icon-primary)] transition-transform duration-200">
            {isUploading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Plus size={20} strokeWidth={1.85} />
            )}
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] font-normal text-[var(--text-primary)]">
              {isUploading
                ? "Uploading files..."
                : isDragging
                  ? "Drop files to upload"
                  : "Upload files or drag here"}
            </p>
            <p className="truncate text-[9px] text-[var(--text-muted)]/80">
              PDF, DOCX, TXT, MD, CSV, Code & Images
            </p>
          </div>

          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--bg-send-btn)] text-[var(--text-send-btn)] shadow-xs transition-opacity duration-150 group-hover:opacity-90">
            <Upload size={17} strokeWidth={2} />
          </span>
        </button>
      </div>
    </div>
  );
};

export default Source;
