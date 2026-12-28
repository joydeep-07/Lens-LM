// src/ui/Source.jsx
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Logs, PanelRightClose, RefreshCw, Upload, X } from "lucide-react";
import { toast } from "sonner";
import EmptySource from "./EmptySource";
import QrCode from "./QrCode";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import LazyImage from "../components/LazyImage";
import GlowInputShell from "../components/GlowInputShell";
import StarterPrompts from "../components/chat/StarterPrompts";

const DEFAULT_ACCEPT =
  ".pdf,.txt,.doc,.docx,.md,.csv,.xls,.xlsx,.js,.py,.jsx,.html,.css";

const IMAGE_EXTENSIONS = new Set([
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "bmp",
  "svg",
  "heic",
  "heif",
  "avif",
  "tiff",
  "tif",
  "ico",
]);

const isImageFile = (file) => {
  if (file?.type?.startsWith("image/")) return true;
  const ext = file?.name?.split(".").pop()?.toLowerCase() || "";
  return IMAGE_EXTENSIONS.has(ext);
};

const SOURCE_SUGGESTIONS = [
  {
    id: "upload-docs",
    title: "Upload Resume",
    mobileTitle: "Upload Resume",
    description: "PDF, Word documents & text files",
    icon: "docs",
    accept: ".pdf,.doc,.docx,.txt,.md",
  },
  {
    id: "upload-code",
    title: "Import code files",
    mobileTitle: "Import code files",
    description: "JS, Python, HTML & CSS",
    icon: "code",
    accept: ".js,.jsx,.py,.html,.css",
  },
  {
    id: "upload-data",
    title: "Add spreadsheets",
    mobileTitle: "Upload CSV or Excel files",
    description: "CSV, XLS & XLSX tables",
    icon: "data",
    accept: ".csv,.xls,.xlsx,.txt",
  },
];

const Source = ({
  chatId,
  onChatCreated,
  files,
  setFiles,
  sourcePreview = true,
  onCollapse,
}) => {
  const fileInputRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [indexingFileId, setIndexingFileId] = useState(null);

  const openFilePicker = (accept = DEFAULT_ACCEPT) => {
    if (!fileInputRef.current || isUploading) return;
    fileInputRef.current.accept = accept || DEFAULT_ACCEPT;
    fileInputRef.current.click();
  };

  const handleManualIndex = async (fileId) => {
    if (!chatId || !fileId || indexingFileId === fileId) return;
    setIndexingFileId(fileId);
    try {
      await api.post(endpoints.indexFile(chatId, fileId));
      setFiles((prev) =>
        prev.map((f) =>
          (f._id || f.id) === fileId
            ? { ...f, processingStatus: "processing" }
            : f,
        ),
      );
      toast.success("Indexing started.");
    } catch (error) {
      toast.error(error.message || "Failed to start indexing.");
    } finally {
      setIndexingFileId(null);
    }
  };

  const handleFiles = async (selectedFiles) => {
    const incomingFiles = Array.from(selectedFiles);
    if (incomingFiles.length === 0) return;

    const newFilesArray = incomingFiles.filter((file) => !isImageFile(file));
    const rejectedCount = incomingFiles.length - newFilesArray.length;

    if (rejectedCount > 0) {
      toast.error(
        rejectedCount === incomingFiles.length
          ? "Image uploads are not supported."
          : `${rejectedCount} image${rejectedCount > 1 ? "s were" : " was"} skipped. Only documents, spreadsheets, and code files are supported.`,
      );
    }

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

        <div className="flex items-center gap-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[var(--bg-hover)]">
            <QrCode />
          </div>
          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              title="Collapse sources panel"
              aria-label="Collapse sources panel"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
            >
              <PanelRightClose size={16} strokeWidth={1.85} />
            </button>
          )}
        </div>
      </header>

      {/* Hidden File Input */}
      <input
        id="source-file-input"
        ref={fileInputRef}
        type="file"
        multiple
        accept={DEFAULT_ACCEPT}
        className="hidden"
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
          event.target.accept = DEFAULT_ACCEPT;
        }}
      />

      {/* Middle Scrollable Area: Empty Hero vs Added Files */}
      <div
        className={`relative z-10 flex min-h-0 flex-1 flex-col overflow-y-auto ${
          isEmpty ? "" : "px-3.5 pt-2 pb-4 sm:px-4"
        }`}
      >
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

                        {sourcePreview && (
                          <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                            {fileSize && (
                              <span className="tabular-nums">{fileSize}</span>
                            )}
                            {fileSize && (
                              <span className="h-1 w-1 rounded-full bg-[var(--text-muted)]/45" />
                            )}
                            {file.processingStatus === "pending" ? (
                              <button
                                type="button"
                                onClick={() => handleManualIndex(fileId)}
                                disabled={indexingFileId === fileId}
                                className="inline-flex cursor-pointer items-center gap-1 font-medium text-[var(--google-yellow)] hover:underline disabled:opacity-60"
                              >
                                <RefreshCw
                                  size={10}
                                  className={
                                    indexingFileId === fileId
                                      ? "animate-spin"
                                      : ""
                                  }
                                />
                                Pending · Index
                              </button>
                            ) : file.processingStatus === "processing" ? (
                              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--chat-accent)]">
                                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--chat-accent)]" />
                                Indexing...
                              </span>
                            ) : file.processingStatus === "failed" ? (
                              <button
                                type="button"
                                onClick={() => handleManualIndex(fileId)}
                                className="inline-flex cursor-pointer items-center gap-1 font-medium text-[var(--google-red)] hover:underline"
                              >
                                Failed · Retry
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                                <span className="h-1.5 w-1.5 rounded-full bg-[var(--google-green)]" />
                                Ready
                              </span>
                            )}
                          </div>
                        )}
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

      {/* Bottom Dock: Quick Upload Prompts + Spacer (empty, desktop) + Upload Capsule aligned with LHS */}
      <div className="relative z-20 shrink-0 pt-1">
        <AnimatePresence>
          {isEmpty && (
            <div key="empty-source-dock" className="hidden md:block">
              <StarterPrompts
                disabled={isUploading}
                suggestions={SOURCE_SUGGESTIONS}
                onSelectSuggestion={(_, item) =>
                  openFilePicker(item?.accept || DEFAULT_ACCEPT)
                }
              />
              {/* Matches LHS LevelTogglePills height for parallel hero alignment */}
              <div aria-hidden="true" className="mb-2 h-[32px]" />
            </div>
          )}
        </AnimatePresence>

        <div className="relative px-3 pb-[max(0.9rem,env(safe-area-inset-bottom))] sm:px-4 sm:pb-5">
          <GlowInputShell
            as="button"
            type="button"
            onClick={() => openFilePicker(DEFAULT_ACCEPT)}
            disabled={isUploading}
            isHighlighted={isDragging || isUploading}
            surfaceClassName="flex min-h-[112px] w-full cursor-pointer flex-col items-center justify-center gap-2 border-dashed px-4 py-3 text-center disabled:cursor-not-allowed disabled:opacity-60 md:min-h-[126px] md:gap-2.5 md:px-5"
          >
            {/* Centered Upload Icon Button (Neutral) */}
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--text-main)] transition-all duration-150 md:h-9 md:w-9">
              {isUploading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Upload size={16} strokeWidth={2.1} />
              )}
            </span>

            {/* Centered Text */}
            <div className="flex max-w-full flex-col items-center">
              <p className="truncate text-sm font-normal leading-snug text-[var(--text-main)] md:text-[15px]">
                {isUploading
                  ? "Uploading files..."
                  : isDragging
                    ? "Drop files to upload"
                    : "Upload files or drag here"}
              </p>
              <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                PDF, DOCX, TXT, MD, CSV, Excel &amp; Code
              </p>
            </div>
          </GlowInputShell>
        </div>
      </div>
    </div>
  );
};

export default Source;
