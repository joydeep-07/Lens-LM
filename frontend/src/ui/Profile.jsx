import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Shield,
  CreditCard,
  Key,
  Bell,
  Globe,
  FolderKanban,
} from "lucide-react";

import Logout from "./Logout";
import ProfileSettings from "../settings/ProfileSettings";
// Import other component views here as you create them:
// import AccountSecurity from "../settings/AccountSecurity";
// import BillingPlans from "../settings/BillingPlans";

const Profile = () => {
  const [activeTab, setActiveTab] = useState("public-profile");

  const navigationGroups = [
    {
      items: [
        { id: "public-profile", label: "Profile", icon: User },
        {
          id: "account-security",
          label: "Account & Security",
          icon: Shield,
        },
        {
          id: "billing-subscriptions",
          label: "Billing & Plans",
          icon: CreditCard,
        },
        { id: "api-credentials", label: "Developer Keys", icon: Key },
      ],
    },
    {
      heading: "Preferences",
      items: [
        { id: "notifications", label: "Notification feeds", icon: Bell },
        { id: "connected-apps", label: "Connected services", icon: Globe },
      ],
    },
  ];

  // Flatten all navigation items into a single list for easy lookup
  const allTabs = navigationGroups.flatMap((group) => group.items);

  // Map active tab keys directly to component views
  const TAB_COMPONENTS = {
    "public-profile": <ProfileSettings />,
    // "account-security": <AccountSecurity />,
    // "billing-subscriptions": <BillingPlans />,
  };

  // Active tab helper data for placeholder rendering
  const activeTabItem = allTabs.find((tab) => tab.id === activeTab);
  const ActiveIcon = activeTabItem?.icon || FolderKanban;
  const tabLabel = activeTabItem?.label || activeTab.replace("-", " ");

  return (
    <div
      style={{ boxShadow: "var(--shadow-popover)" }}
      className="flex h-[min(37.5rem,calc(100dvh-1.75rem))] w-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] sm:h-[min(37.5rem,calc(100dvh-3rem))] md:flex-row"
    >
      {/* Sidebar Navigation */}
      <aside className="flex max-h-[38%] min-h-0 w-full shrink-0 flex-col border-b border-[var(--border-subtle)] bg-[var(--bg-secondary)]/55 select-none md:max-h-none md:w-64 md:border-r md:border-b-0">
        <div className="font-heading px-4 pt-3.5 pb-2.5 text-[18px] font-light tracking-tight text-[var(--text-primary)]">
          Profile
        </div>

        {/* Scrollable Nav Links */}
        <nav className="flex-1 space-y-5 overflow-y-auto px-2.5 py-2 text-xs font-medium">
          {navigationGroups.map((group, index) => (
            <div key={index} className="space-y-0.5">
              {group.heading && (
                <div className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]/60">
                  {group.heading}
                </div>
              )}

              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    type="button"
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
                        layoutId="activeProfileSidebarTab"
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
                        isActive ? "opacity-100" : "opacity-60"
                      }`}
                    />

                    <span className="z-10 truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="p-2">
          <Logout />
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="relative flex flex-1 min-h-0 min-w-0 flex-col md:h-full overflow-y-auto">
        {TAB_COMPONENTS[activeTab] ? (
          TAB_COMPONENTS[activeTab]
        ) : (
          <div className="relative flex flex-1 select-none flex-col items-center justify-center p-8 text-center">
            <div className="relative z-10 flex max-w-sm flex-col items-center">
              {/* Dynamic Icon Container */}
              <div className="group relative mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/60">
                <ActiveIcon className="relative z-10 h-6 w-6 text-[var(--icon-muted)] transition-colors group-hover:text-[var(--icon-primary)]" />
              </div>

              {/* Title */}
              <h4 className="font-heading text-lg font-light tracking-tight text-[var(--text-primary)]">
                {tabLabel} Settings
              </h4>

              {/* Subtitle */}
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--text-muted)]">
                Options for{" "}
                <span className="font-medium text-[var(--text-main)]">
                  {tabLabel}
                </span>{" "}
                are currently being developed and will be available in an
                upcoming update.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Profile;
