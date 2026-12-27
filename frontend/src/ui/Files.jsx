import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import {
  Search,
  FileText,
  Trash2,
  Download,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import SegmentedControl from "../components/SegmentedControl";
import DeleteModal from "../components/DeleteModal"; 
import FileSkeleton from "../skeleton/FileSkeleton"; 
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { formatDate } from "../utils/dateFormatter"; 
import LazyImage from "../components/LazyImage";

const Files = () => {
  const defaultDocumentView = useSelector(
    (state) => state.settings?.data?.documents?.defaultDocumentView || "list",
  );

  const [filesList, setFilesList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewModeOverride, setViewModeOverride] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const viewMode =
    viewModeOverride ?? (defaultDocumentView === "grid" ? "Tiles" : "Grid");
  const setViewMode = (next) => setViewModeOverride(next);

  // Delete modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);

  // Fetch all chats and extract all uploaded files on mount
  useEffect(() => {
    const fetchUserFiles = async () => {
      try {
        setIsLoading(true);
        const response = await api.get(endpoints.getChats);
        const chats = response.data.chats || [];

        const detailedChatsPromises = chats.map((chat) =>
          api.get(endpoints.getChat(chat._id || chat.id)).catch(() => null),
        );

        const chatResponses = await Promise.all(detailedChatsPromises);

        let allFiles = [];
        chatResponses.forEach((res) => {
          if (res && res.data && res.data.chat) {
            const chat = res.data.chat;
            const chatFiles = chat.files || chat.sources || [];
            chatFiles.forEach((file) => {
              allFiles.push({
                ...file,
                id: file._id || file.id,
                chatId: chat._id || chat.id,
                chatTitle: chat.title || "Untitled Chat",
              });
            });
          }
        });

        setFilesList(allFiles);
      } catch (error) {
        console.error("Failed to fetch user files:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserFiles();
  }, []);

  const handleOpenDeleteModal = (file) => {
    setFileToDelete(file);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!fileToDelete) return;
    try {
      await api.delete(
        endpoints.deleteFile(fileToDelete.chatId, fileToDelete.id),
      );
      setFilesList((prev) =>
        prev.filter((file) => file.id !== fileToDelete.id),
      );
    } catch (error) {
      console.error("Failed to delete file:", error);
      alert("Failed to delete file.");
    } finally {
      setFileToDelete(null);
    }
  };

  const handleDownloadFile = async (file) => {
    try {
      const downloadEndpoint = endpoints.downloadFile
        ? endpoints.downloadFile(file.chatId, file.id)
        : `/chats/${file.chatId}/files/${file.id}/download`;

      const response = await api.get(downloadEndpoint, {
        responseType: "blob",
      });

      // Create a temporary object URL to trigger browser download
      const blob = new Blob([response.data]);
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = file.originalName || file.name || "download";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error("Failed to download file:", error);
      alert("Failed to download file.");
    }
  };

  const filteredFiles = filesList.filter((file) => {
    const query = searchQuery.toLowerCase().trim();
    const name = (file.originalName || file.name || "").toLowerCase();
    const chatTitle = (file.chatTitle || "").toLowerCase();
    return name.includes(query) || chatTitle.includes(query);
  });

  const getFileIcon = (fileName) => {
    if (!fileName) return "./icons.svg";
    const extension = fileName.split(".").pop().toLowerCase();

    if (["doc", "docx"].includes(extension)) return "./word.svg";
    if (["pdf"].includes(extension)) return "./pdf.svg";
    if (["xls", "xlsx", "csv"].includes(extension)) return "./excel.svg";
    if (["jpg", "png", "jpeg"].includes(extension)) return "./image.svg";
    if (["js", "jsx", "py", "html", "css"].includes(extension))
      return "./code.svg";
    if ([].includes(extension)) return "./html.svg";
    return "./icons.svg";
  };

  return (
    <>
      <div
        style={{ boxShadow: "var(--shadow-popover)" }}
        className="flex h-[min(37.5rem,calc(100dvh-1.75rem))] w-full flex-col overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] sm:h-[min(37.5rem,calc(100dvh-3rem))] md:rounded-2xl"
      >
        {/* Header & Controls */}
        <div className="flex shrink-0 flex-col justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 sm:px-6 sm:py-3.5">
          <div className="flex items-center gap-2.5">
            <LazyImage
              src="./word.svg"
              alt=""
              width={18}
              height={22}
              className="h-auto w-4.5"
            />
            <h2 className="font-heading text-[19px] font-light tracking-tight text-[var(--text-primary)]">
              Documents
            </h2>
          </div>

          <div className="flex w-full items-center gap-2.5 sm:w-auto">
            <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-[var(--border-light)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-secondary)] transition-colors focus-within:border-[var(--border-strong)] sm:w-64 sm:flex-initial">
              <Search size={14} className="shrink-0 text-[var(--icon-muted)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search files or chats..."
                className="w-full border-none bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
              />
            </div>

            {/* View Toggler */}
            <SegmentedControl
              options={["Grid", "Tiles"]}
              value={viewMode}
              onChange={setViewMode}
              layoutId="filesViewModePill"
            />
          </div>
        </div>

        {/* Files Content Area */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
          {isLoading ? (
            <FileSkeleton viewMode={viewMode} />
          ) : filteredFiles.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/60">
                <FileText
                  size={22}
                  className="text-[var(--icon-muted)]"
                />
              </div>
              <h3 className="font-heading text-lg font-light tracking-tight text-[var(--text-primary)]">
                No documents found
              </h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--text-muted)]">
                Files you upload inside your chat sessions will appear here.
              </p>
            </div>
          ) : (
            /* Dynamic Animated Layout Rendering */
            <motion.div
              layout
              transition={{
                duration: 0.3,
                type: "spring",
                stiffness: 300,
                damping: 30,
              }}
              className={
                viewMode === "Grid"
                  ? "grid grid-cols-1 md:grid-cols-3 gap-3"
                  : "grid grid-cols-2 md:grid-cols-4 gap-3"
              }
            >
              <AnimatePresence mode="popLayout">
                {filteredFiles.map((file) => {
                  const fileName =
                    file.originalName || file.name || "Untitled File";
                  const fileSize = file.size
                    ? (file.size / 1024).toFixed(1) + " KB"
                    : "";
                  const uploadDate = file.uploadedAt
                    ? formatDate(file.uploadedAt)
                    : "Recent";

                  return (
                    <motion.div
                      key={file.id}
                      layout
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      className="flex flex-col justify-between"
                    >
                      {viewMode === "Tiles" ? (
                        /* TILES VIEW (Card block layout) */
                        <div className="flex h-full flex-col justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)]/85 p-4 text-left backdrop-blur-md transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]">
                          <div className="flex items-start justify-between">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                              <LazyImage
                                src={getFileIcon(fileName)}
                                width={26}
                                height={26}
                                className="h-6 w-6 object-contain"
                                alt=""
                              />
                            </div>
                            <div className="flex items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => handleDownloadFile(file)}
                                title="Download file"
                                className="cursor-pointer rounded-full p-1.5 text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--chat-accent)]"
                              >
                                <Download size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenDeleteModal(file)}
                                title="Delete file"
                                className="cursor-pointer rounded-full p-1.5 text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--google-red)]"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          <div className="min-w-0 space-y-1">
                            <p
                              title={fileName}
                              className="truncate text-[13.5px] font-medium text-[var(--text-primary)]"
                            >
                              {fileName}
                            </p>
                            <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                              <span className="truncate">{uploadDate}</span>
                              <span className="shrink-0 tabular-nums font-medium">{fileSize}</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        /* GRID VIEW (Row list layout) */
                        <div className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)]/85 p-3 backdrop-blur-md transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-hover)]">
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-secondary)]">
                              <LazyImage
                                src={getFileIcon(fileName)}
                                width={22}
                                height={22}
                                className="h-5 w-5 object-contain"
                                alt=""
                              />
                            </div>

                            <div className="min-w-0">
                              <p
                                title={fileName}
                                className="truncate text-[13.5px] font-medium text-[var(--text-primary)]"
                              >
                                {fileName}
                              </p>

                              <div className="mt-0.5 flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
                                {fileSize && <span className="tabular-nums">{fileSize}</span>}
                                <span className="h-1 w-1 rounded-full bg-[var(--text-muted)]/45" />
                                <span>{uploadDate}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => handleDownloadFile(file)}
                              title="Download file"
                              aria-label={`Download ${fileName}`}
                              className="cursor-pointer rounded-full p-1.5 text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--chat-accent)]"
                            >
                              <Download size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenDeleteModal(file)}
                              title="Delete file"
                              aria-label={`Delete ${fileName}`}
                              className="cursor-pointer rounded-full p-1.5 text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--google-red)]"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <DeleteModal
        isOpen={isDeleteModalOpen}
        onCancel={() => {
          setIsDeleteModalOpen(false);
          setFileToDelete(null);
        }}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
};

export default Files;
