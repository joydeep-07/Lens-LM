import React, { useState, useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileCode2,
  Check,
  Copy,
  Trash2,
  RotateCcw,
  CircleCheckBig,
  Plus,
  Pencil,
  X,
} from "lucide-react";
import api from "../api/axios";
import endpoints from "../api/endpoints";

const STORAGE_KEY = "vscode_rules_tabs_v1";

const DEFAULT_RULES = `# System & Response Rules
1. Keep responses clear, accurate, and direct.
2. Avoid filler phrases or unnecessary disclaimers.
3. Ask for clarification when key details are missing.
`;

const INITIAL_TABS = [
  {
    id: "tab-system",
    name: "rules.md",
    content: DEFAULT_RULES,
  },
];

const sanitizeTabName = (rawName, fallback = "untitled.md") => {
  const trimmed = rawName.trim();
  if (!trimmed) return fallback;
  return trimmed.includes(".") ? trimmed : `${trimmed}.md`;
};

const getStorageKey = (userId) =>
  userId ? `${STORAGE_KEY}_${userId}` : null;

let inFlightRulesSave = null;

const loadCachedRules = (storageKey) => {
  if (!storageKey) return null;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.tabs) && parsed.tabs.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial tab
  }
  return null;
};

const Rules = () => {
  const user = useSelector((state) => state.auth.user);
  const userId = user?.id || user?._id || "";
  const storageKey = getStorageKey(userId);

  const [tabs, setTabs] = useState(() => {
    const cached = loadCachedRules(storageKey);
    return cached ? cached.tabs : INITIAL_TABS;
  });

  const [activeTabId, setActiveTabId] = useState(() => {
    const cached = loadCachedRules(storageKey);
    if (
      cached?.activeTabId &&
      cached.tabs.some((t) => t.id === cached.activeTabId)
    ) {
      return cached.activeTabId;
    }
    return cached ? cached.tabs[0].id : INITIAL_TABS[0].id;
  });

  const [editingTabId, setEditingTabId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [savedStatus, setSavedStatus] = useState("Saved");
  const [copied, setCopied] = useState(false);
  const [cursor, setCursor] = useState({ line: 1, col: 1 });
  const [saveVersion, setSaveVersion] = useState(0);

  const textareaRef = useRef(null);
  const gutterRef = useRef(null);
  const renameInputRef = useRef(null);
  const hasPersistedRulesRef = useRef(false);
  const hasEditedBeforeFetchRef = useRef(false);
  const saveTimerRef = useRef(null);
  const saveVersionRef = useRef(0);
  const isMountedRef = useRef(true);
  const latestStateRef = useRef({
    tabs,
    activeTabId,
    dirty: false,
    storageKey,
  });

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const content = activeTab?.content ?? "";

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      if (latestStateRef.current.dirty) {
        const { tabs: pendingTabs, activeTabId: pendingActiveId, storageKey: key } =
          latestStateRef.current;
        if (key) {
          try {
            localStorage.setItem(
              key,
              JSON.stringify({ tabs: pendingTabs, activeTabId: pendingActiveId }),
            );
          } catch {
            // Ignore localStorage quota errors
          }
        }
        inFlightRulesSave = api
          .patch(endpoints.saveRules, {
            tabs: pendingTabs,
            activeTabId: pendingActiveId,
          })
          .catch((err) => {
            console.error("Failed to flush rules on unmount:", err);
          })
          .finally(() => {
            inFlightRulesSave = null;
          });
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    hasEditedBeforeFetchRef.current = false;

    if (!userId) {
      return undefined;
    }

    const fetchUserRules = async () => {
      setSavedStatus("Loading...");
      try {
        if (inFlightRulesSave) {
          await inFlightRulesSave;
          if (cancelled) return;
        }
        const response = await api.get(endpoints.getRules);
        if (cancelled) return;

        const serverTabs = response.data?.tabs;
        const serverActiveId = response.data?.activeTabId;

        if (!hasEditedBeforeFetchRef.current) {
          if (Array.isArray(serverTabs) && serverTabs.length > 0) {
            const resolvedActiveId = serverTabs.some(
              (t) => t.id === serverActiveId,
            )
              ? serverActiveId
              : serverTabs[0].id;

            hasPersistedRulesRef.current = true;
            setTabs(serverTabs);
            setActiveTabId(resolvedActiveId);
            latestStateRef.current = {
              tabs: serverTabs,
              activeTabId: resolvedActiveId,
              dirty: false,
              storageKey,
            };

            if (storageKey) {
              try {
                localStorage.setItem(
                  storageKey,
                  JSON.stringify({
                    tabs: serverTabs,
                    activeTabId: resolvedActiveId,
                  }),
                );
              } catch {
                // Ignore localStorage errors
              }
            }
          } else {
            hasPersistedRulesRef.current = false;
            setTabs(INITIAL_TABS);
            setActiveTabId(INITIAL_TABS[0].id);
            latestStateRef.current = {
              tabs: INITIAL_TABS,
              activeTabId: INITIAL_TABS[0].id,
              dirty: false,
              storageKey,
            };
          }
        }

        setSavedStatus("Saved");
      } catch (err) {
        if (cancelled) return;
        console.error("Failed to fetch user rules:", err);
        setSavedStatus("Offline");
      }
    };

    fetchUserRules();

    return () => {
      cancelled = true;
    };
  }, [userId, storageKey]);

  const scheduleSave = (nextTabs, nextActiveTabId) => {
    hasEditedBeforeFetchRef.current = true;
    const nextVersion = saveVersionRef.current + 1;
    saveVersionRef.current = nextVersion;

    latestStateRef.current = {
      tabs: nextTabs,
      activeTabId: nextActiveTabId,
      dirty: true,
      storageKey,
    };

    if (storageKey) {
      try {
        localStorage.setItem(
          storageKey,
          JSON.stringify({ tabs: nextTabs, activeTabId: nextActiveTabId }),
        );
      } catch {
        // Ignore localStorage quota errors
      }
    }

    setSavedStatus("Saving...");
    setSaveVersion(nextVersion);
  };

  useEffect(() => {
    if (saveVersion === 0) return undefined;

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    const capturedVersion = saveVersion;
    const { tabs: tabsToSave, activeTabId: activeIdToSave } =
      latestStateRef.current;

    saveTimerRef.current = setTimeout(async () => {
      saveTimerRef.current = null;
      try {
        await api.patch(endpoints.saveRules, {
          tabs: tabsToSave,
          activeTabId: activeIdToSave,
        });
        hasPersistedRulesRef.current = true;
        if (saveVersionRef.current === capturedVersion) {
          latestStateRef.current.dirty = false;
          if (isMountedRef.current) {
            setSavedStatus("Saved");
          }
        }
      } catch (err) {
        console.error("Failed to save rules:", err);
        if (isMountedRef.current && saveVersionRef.current === capturedVersion) {
          setSavedStatus("Error saving");
        }
      }
    }, 400);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [saveVersion]);

  useEffect(() => {
    if (editingTabId && renameInputRef.current) {
      renameInputRef.current.focus();
      renameInputRef.current.select();
    }
  }, [editingTabId]);

  const updateActiveContent = (nextContent) => {
    const nextTabs = tabs.map((tab) =>
      tab.id === activeTab.id ? { ...tab, content: nextContent } : tab,
    );
    setTabs(nextTabs);
    scheduleSave(nextTabs, activeTabId);
  };

  const handleCreateTab = () => {
    const newId = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const nextNumber = tabs.length + 1;
    const newTab = {
      id: newId,
      name: `rules-${nextNumber}.md`,
      content: `# Rules ${nextNumber}\n1. `,
    };

    const nextTabs = [...tabs, newTab];
    setTabs(nextTabs);
    setActiveTabId(newId);
    setCursor({ line: 2, col: 4 });
    scheduleSave(nextTabs, newId);
  };

  const handleDeleteTab = (e, tabId) => {
    e.stopPropagation();
    if (tabs.length <= 1) return;

    const remaining = tabs.filter((t) => t.id !== tabId);
    const nextActiveId =
      activeTabId === tabId
        ? remaining[remaining.length - 1].id
        : activeTabId;

    setTabs(remaining);

    if (editingTabId === tabId) {
      setEditingTabId(null);
    }

    if (activeTabId === tabId) {
      setActiveTabId(nextActiveId);
      setCursor({ line: 1, col: 1 });
    }

    scheduleSave(remaining, nextActiveId);
  };

  const startRenaming = (e, tab) => {
    e.stopPropagation();
    setEditingTabId(tab.id);
    setEditingName(tab.name);
  };

  const commitRename = (tabId) => {
    const nextTabs = tabs.map((tab) =>
      tab.id === tabId
        ? { ...tab, name: sanitizeTabName(editingName, tab.name) }
        : tab,
    );
    setTabs(nextTabs);
    setEditingTabId(null);
    scheduleSave(nextTabs, activeTabId);
  };

  const handleRenameKeyDown = (e, tabId) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commitRename(tabId);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setEditingTabId(null);
    }
  };

  const updateCursorPosition = (el) => {
    if (!el) return;
    const pos = el.selectionStart ?? 0;
    const textBefore = el.value.slice(0, pos);
    const lines = textBefore.split("\n");
    setCursor({
      line: lines.length,
      col: lines[lines.length - 1].length + 1,
    });
  };

  const handleScroll = () => {
    if (textareaRef.current && gutterRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleClear = () => {
    updateActiveContent("");
    setCursor({ line: 1, col: 1 });
  };

  const handleReset = () => {
    updateActiveContent(DEFAULT_RULES);
    setCursor({ line: 1, col: 1 });
  };

  const lineCount = content === "" ? 1 : content.split("\n").length;
  const charCount = content.length;

  return (
    <div
      style={{ boxShadow: "var(--shadow-popover)" }}
      className="flex h-[min(37.5rem,calc(100dvh-1.75rem))] w-full flex-col overflow-hidden rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] sm:h-[min(37.5rem,calc(100dvh-3rem))] md:rounded-2xl"
    >
      {/* Title Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 px-3.5">
        <div className="flex items-center gap-2">
          <CircleCheckBig size={14} className="text-[var(--chat-accent)]" />
          <span className="font-heading text-[16px] font-light tracking-tight text-[var(--text-primary)]">
            Rules Editor
          </span>
          <span className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2 py-0.5 text-[10px] font-medium leading-tight text-[var(--text-muted)]">
            {savedStatus}
          </span>
        </div>

        {/* Editor Action Icons */}
        <div className="flex items-center gap-0.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={handleCopy}
            title="Copy active rules"
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-main)]/70 hover:text-[var(--text-main)]"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span className="hidden sm:inline">
              {copied ? "Copied" : "Copy"}
            </span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={handleReset}
            title="Restore default rules in active tab"
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-main)]/70 hover:text-[var(--text-main)]"
          >
            <RotateCcw size={12} />
            <span className="hidden sm:inline">Default</span>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={handleClear}
            title="Clear active tab"
            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-red-500/10 hover:text-red-400"
          >
            <Trash2 size={12} />
            <span className="hidden sm:inline">Clear</span>
          </motion.button>
        </div>
      </div>

      {/* VS Code Tab Bar (flush 35px height, tight horizontal tab padding) */}
      <div
        role="tablist"
        aria-label="Rule files"
        className="flex h-[35px] shrink-0 items-stretch overflow-x-auto border-b border-[var(--border-light)]/35 bg-[var(--bg-secondary)]/40"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            const isEditing = editingTabId === tab.id;

            return (
              <motion.div
                key={tab.id}
                layout
                initial={{ opacity: 0, scale: 0.96, x: -8 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.94, width: 0 }}
                transition={{
                  layout: { type: "spring", stiffness: 460, damping: 36 },
                  duration: 0.16,
                }}
                role="tab"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                onClick={() => {
                  setActiveTabId(tab.id);
                  setCursor({ line: 1, col: 1 });
                  if (hasPersistedRulesRef.current || latestStateRef.current.dirty) {
                    scheduleSave(tabs, tab.id);
                  }
                }}
                onDoubleClick={(e) => startRenaming(e, tab)}
                className={`group relative flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-r border-[var(--border-light)]/30 pl-2.5 pr-1.5 text-xs transition-colors ${
                  isActive
                    ? "text-[var(--text-main)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-main)]/25 hover:text-[var(--text-main)]"
                }`}
              >
                {/* Sliding Active Tab Surface */}
                {isActive && (
                  <motion.div
                    layoutId="activeRulesTabSurface"
                    transition={{ type: "spring", stiffness: 450, damping: 35 }}
                    className="absolute inset-0 z-0 bg-[var(--bg-main)]"
                  />
                )}

                {/* Sliding Top Accent Bar */}
                {isActive && (
                  <motion.span
                    layoutId="activeRulesTabAccent"
                    transition={{ type: "spring", stiffness: 500, damping: 38 }}
                    className="absolute inset-x-0 top-0 z-10 h-[2px] bg-sky-500/85"
                  />
                )}

                <FileCode2
                  size={13}
                  className={`relative z-10 shrink-0 ${
                    isActive
                      ? "text-sky-400"
                      : "text-[var(--text-secondary)]/70"
                  }`}
                />

                {isEditing ? (
                  <input
                    ref={renameInputRef}
                    type="text"
                    value={editingName}
                    onChange={(e) => setEditingName(e.target.value)}
                    onBlur={() => commitRename(tab.id)}
                    onKeyDown={(e) => handleRenameKeyDown(e, tab.id)}
                    onClick={(e) => e.stopPropagation()}
                    aria-label="Rename tab"
                    className="relative z-10 w-24 rounded border border-sky-500/60 bg-[var(--bg-secondary)] px-1 py-0 font-mono text-[12px] text-[var(--text-main)] focus:outline-none"
                  />
                ) : (
                  <span
                    title="Double-click to rename"
                    className="relative z-10 pr-0.5 font-mono text-[12px] leading-none"
                  >
                    {tab.name}
                  </span>
                )}

                {/* Tab Action Icons (Rename & Close) */}
                {!isEditing && (
                  <div className="relative z-10 flex items-center gap-0.5">
                    <button
                      type="button"
                      onClick={(e) => startRenaming(e, tab)}
                      title="Rename tab"
                      aria-label={`Rename ${tab.name}`}
                      className="rounded p-0.5 text-[var(--text-secondary)] opacity-0 transition-opacity hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)] group-hover:opacity-100 focus:opacity-100"
                    >
                      <Pencil size={11} />
                    </button>

                    {tabs.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => handleDeleteTab(e, tab.id)}
                        title="Close tab"
                        aria-label={`Close ${tab.name}`}
                        className={`rounded p-0.5 text-[var(--text-secondary)] transition-opacity hover:bg-[var(--bg-secondary)] hover:text-[var(--text-main)] ${
                          isActive
                            ? "opacity-75 hover:opacity-100"
                            : "opacity-0 group-hover:opacity-100 focus:opacity-100"
                        }`}
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* New Tab Button */}
        <motion.button
          layout
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={handleCreateTab}
          title="New rule tab"
          aria-label="New rule tab"
          className="flex h-full shrink-0 items-center justify-center px-2.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-main)]/40 hover:text-[var(--text-main)]"
        >
          <Plus size={14} />
        </motion.button>
      </div>

      {/* Editor Surface (borderless gutter + matched line-height/font-size) */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.14, ease: "easeOut" }}
            className="flex min-h-0 flex-1 overflow-hidden"
          >
            {/* Line Numbers Gutter */}
            <div
              ref={gutterRef}
              aria-hidden="true"
              className="w-11 shrink-0 select-none overflow-hidden pt-2 pb-12 font-mono text-[13px] leading-[21px]"
            >
              {Array.from({ length: lineCount }, (_, idx) => {
                const lineNum = idx + 1;
                const isCurrentLine = cursor.line === lineNum;

                return (
                  <div
                    key={lineNum}
                    className={`pr-4 text-right transition-colors ${
                      isCurrentLine
                        ? "text-[var(--text-main)]"
                        : "text-[var(--text-secondary)]/45"
                    }`}
                  >
                    {lineNum}
                  </div>
                );
              })}
            </div>

            {/* Editable Textarea */}
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => {
                updateActiveContent(e.target.value);
                updateCursorPosition(e.target);
              }}
              onScroll={handleScroll}
              onClick={(e) => updateCursorPosition(e.target)}
              onKeyUp={(e) => updateCursorPosition(e.target)}
              placeholder="Write your rules here, one per line..."
              spellCheck={false}
              aria-label={`Rules editor for ${activeTab.name}`}
              className="h-full w-full resize-none bg-transparent pl-1 pr-4 pt-2 pb-12 font-mono text-[13px] leading-[21px] text-[var(--text-main)] placeholder-[var(--text-secondary)]/45 selection:bg-sky-500/25 focus:outline-none"
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* VS Code Bottom Status Bar (slim 22px height) */}
      <div className="flex h-[24px] shrink-0 items-center justify-between border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 px-3 font-mono text-[11px] leading-none text-[var(--text-muted)]">
        <div className="flex items-center gap-2">
          <span className="px-1 py-0.5 text-[var(--text-main)]/85">
            Ln {cursor.line}, Col {cursor.col}
          </span>
          <span className="hidden px-1 py-0.5 sm:inline">
            {lineCount} {lineCount === 1 ? "line" : "lines"} · {charCount}{" "}
            {charCount === 1 ? "char" : "chars"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <motion.span
            key={activeTab.name}
            initial={{ opacity: 0, y: 2 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.12 }}
            className="hidden px-1 py-0.5 sm:inline"
          >
            {activeTab.name}
          </motion.span>
          <span className="px-1 py-0.5">UTF-8</span>
        </div>
      </div>
    </div>
  );
};

export default Rules;
