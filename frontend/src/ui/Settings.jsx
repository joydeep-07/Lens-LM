import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Search, X } from "lucide-react";

import { SETTINGS_CATEGORIES } from "../settings/categories";
import GeneralSettings from "../settings/General";
import ChatSettings from "../settings/ChatSettings";
import VoiceSettings from "../settings/VoiceSettings";
import AiPreferences from "../settings/AiPreferences";
import DocumentSettings from "../settings/DocumentSettings";
import PrivacySettings from "../settings/PrivacySettings";
import ProfileSettings from "../settings/ProfileSettings";

const SETTINGS_VIEWS = {
  general: GeneralSettings,
  chat: ChatSettings,
  voice: VoiceSettings,
  ai: AiPreferences,
  documents: DocumentSettings,
  privacy: PrivacySettings,
  account: ProfileSettings,
};

const Settings = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SETTINGS_CATEGORIES;
    return SETTINGS_CATEGORIES.filter(
      (cat) =>
        cat.label.toLowerCase().includes(q) ||
        cat.description.toLowerCase().includes(q) ||
        cat.keywords.some((kw) => kw.includes(q)),
    );
  }, [searchQuery]);

  const ActiveView = SETTINGS_VIEWS[activeTab] || GeneralSettings;
  const activeTabItem = SETTINGS_CATEGORIES.find((tab) => tab.id === activeTab);

  return (
    <div
      style={{ boxShadow: "var(--shadow-popover)" }}
      className="flex h-[min(39rem,calc(100dvh-1.75rem))] w-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] sm:h-[min(39rem,calc(100dvh-3rem))] md:flex-row"
    >
      {/* Left Sidebar Navigation (Desktop / Laptop) */}
      <aside className="flex max-h-[38%] min-h-0 w-full shrink-0 flex-col border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 select-none md:max-h-none md:w-64 md:border-r md:border-b-0">
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
          <h1 className="font-heading text-[18px] font-light tracking-tight text-[var(--text-primary)]">
            {activeTabItem?.label || "Settings"}
          </h1>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("close-popup-modal"))}
            aria-label="Close settings"
            title="Close"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
          >
            <X size={15} />
          </button>
        </div>

        {/* Search Filter */}
        <div className="px-2.5 pb-2.5">
          <div className="flex items-center gap-2 rounded-lg border border-[var(--border-light)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-secondary)] transition-colors focus-within:border-[var(--border-strong)]">
            <Search size={14} className="shrink-0 text-[var(--icon-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search settings..."
              aria-label="Search settings"
              className="w-full border-none bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="cursor-pointer text-[var(--icon-muted)] hover:text-[var(--text-primary)]"
              >
                <X size={12} />
              </button>
            )}
          </div>
        </div>

        {/* Category Links */}
        <nav
          aria-label="Settings categories"
          className="flex-1 space-y-0.5 overflow-y-auto px-2.5 pb-4 text-xs font-medium"
        >
          {filteredCategories.length === 0 ? (
            <p className="px-3 py-4 text-center text-[11px] text-[var(--text-muted)]">
              No matching categories.
            </p>
          ) : (
            filteredCategories.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? "font-medium text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="activeSidebarTab"
                      className="absolute inset-0 z-0 rounded-xl bg-[var(--chat-accent-soft)]"
                      transition={{
                        type: "spring",
                        stiffness: 400,
                        damping: 35,
                      }}
                    />
                  )}
                  <Icon
                    size={15}
                    className={`z-10 shrink-0 ${
                      isActive ? "text-[var(--chat-accent)] opacity-100" : "opacity-65"
                    }`}
                  />
                  <span className="z-10 truncate">{item.label}</span>
                </button>
              );
            })
          )}
        </nav>
      </aside>

      {/* Main Content View */}
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto md:h-full">
        <ActiveView />
      </main>
    </div>
  );
};

export default Settings;
