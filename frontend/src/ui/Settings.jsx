import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Search,
  Settings as SettingsIcon,
  User,
  Shield,
  CreditCard,
  Cpu,
  Database,
  Sparkles,
  Clock,
  Code,
  Monitor,
  Sliders,
  Terminal,
  Zap,
  Key,
  X,
  FolderKanban,
} from "lucide-react";

import ComingSoonSettings from "../settings/ComingSoonSettings";

import GeneralSettings from "../settings/General";
import ProfileSettings from "../settings/ProfileSettings";

const Settings = () => {
  const [activeTab, setActiveTab] = useState("account");

  const tabs = [
    { id: "account", label: "Account", icon: User },
    { id: "general", label: "General", icon: SettingsIcon },
    { id: "privacy", label: "Privacy", icon: Shield },
    // { id: "billing", label: "Billing", icon: CreditCard },
    { id: "capabilities", label: "Capabilities", icon: Cpu },
    { id: "memory", label: "Memory", icon: Database },
    { id: "time-focus", label: "Time and focus", icon: Clock },
    { id: "claude-code", label: "Claude Code", icon: Code },
  ];

  const thisComputerTabs = [
    { id: "system", label: "System", icon: Monitor },
    { id: "extensions", label: "Extensions", icon: Sliders },
    { id: "developer", label: "Developer", icon: Terminal },
  ];

  const customizeTabs = [
    { id: "skills", label: "Skills", icon: Zap },
    { id: "connectors", label: "Connectors", icon: Database },
    { id: "plugins", label: "Plugins", icon: Sliders },
  ];

  const platformTabs = [{ id: "api-keys", label: "API keys", icon: Key }];

  // Combine all items to easily lookup icon & label for the active tab
  const allTabs = [
    ...tabs,
    ...thisComputerTabs,
    ...customizeTabs,
    ...platformTabs,
  ];

  // Map active tab keys directly to components
  const TAB_COMPONENTS = {
    general: <GeneralSettings />,
    account: <ProfileSettings />,
    // billing: <BillingSettings />,
    // privacy: <PrivacySettings />,
  };

  // Active tab helper data
  const activeTabItem = allTabs.find((tab) => tab.id === activeTab);
  const ActiveIcon = activeTabItem?.icon || FolderKanban;
  const tabLabel = activeTabItem?.label || activeTab;

  return (
    <div
      style={{ boxShadow: "var(--shadow-popover)" }}
      className="flex h-[min(37.5rem,calc(100dvh-1.75rem))] w-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] sm:h-[min(37.5rem,calc(100dvh-3rem))] md:flex-row"
    >
      {/* Sidebar Navigation */}
      <div className="flex max-h-[38%] min-h-0 w-full shrink-0 flex-col border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 select-none md:max-h-none md:w-64 md:border-r md:border-b-0">
        <div className="font-heading px-4 pt-3.5 pb-2.5 text-[18px] font-light capitalize tracking-tight text-[var(--text-primary)]">
          {activeTab === "general" ? <>Settings</> : <>{tabLabel}</>}
        </div>

        {/* Scrollable Nav Links */}
        <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-5 text-xs font-medium">
          {/* Settings Section */}
          <div className="space-y-0.5">
            <div className="pb-2.5">
              <div className="flex items-center gap-2 rounded-lg border border-[var(--border-light)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-secondary)] transition-colors focus-within:border-[var(--border-strong)]">
                <Search size={14} className="shrink-0 text-[var(--icon-muted)]" />
                <input
                  type="text"
                  placeholder="Search settings..."
                  className="w-full border-none bg-transparent text-xs text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                />
              </div>
            </div>

            {tabs.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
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
                    className={`z-10 ${isActive ? "opacity-100 shrink-0" : "opacity-60 shrink-0"}`}
                  />
                  <span className="truncate z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* This Computer Section */}
          <div className="space-y-0.5">
            <div className="px-3 pb-2 text-[10px] uppercase tracking-wider text-[var(--text-secondary)]/60 font-semibold">
              This computer
            </div>
            {thisComputerTabs.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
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
                    className={`z-10 ${isActive ? "opacity-100 shrink-0" : "opacity-60 shrink-0"}`}
                  />
                  <span className="truncate z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Customize Section */}
          <div className="space-y-0.5">
            <div className="px-3 pb-2 text-[10px] uppercase tracking-wider text-[var(--text-secondary)]/60 font-semibold">
              Customize
            </div>
            {customizeTabs.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`relative flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-colors ${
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
                    className={`z-10 ${isActive ? "opacity-100 shrink-0" : "opacity-60 shrink-0"}`}
                  />
                  <span className="truncate z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Platform Section */}
          <div className="space-y-0.5 pb-4">
            <div className="px-3 pb-2 text-[10px] uppercase tracking-wider text-[var(--text-secondary)]/60 font-semibold">
              Platform
            </div>
            <button
              onClick={() => setActiveTab("api-keys")}
              className={`relative flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left transition-colors ${
                activeTab === "api-keys"
                  ? "font-medium text-[var(--text-primary)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
              }`}
            >
              {activeTab === "api-keys" && (
                <motion.div
                  layoutId="activeSidebarTab"
                  className="absolute inset-0 z-0 rounded-xl bg-[var(--chat-accent-soft)]"
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
              )}
              <div className="flex items-center gap-2.5 truncate z-10">
                <Key size={15} className="opacity-60 shrink-0" />
                <span className="truncate">API keys</span>
              </div>
              <span className="text-[10px] opacity-40 shrink-0 z-10">↗</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content View */}
      <div className="flex-1 min-w-0 min-h-0 flex flex-col md:h-full overflow-y-auto relative">
        {TAB_COMPONENTS[activeTab] ? (
          TAB_COMPONENTS[activeTab]
        ) : (
          <ComingSoonSettings icon={activeTabItem?.icon} label={tabLabel} />
        )}
      </div>
    </div>
  );
};

export default Settings;
