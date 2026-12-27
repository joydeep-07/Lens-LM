import { useState } from "react";
import { User, ChevronRight, BadgeCheck, ChevronLeft } from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

import { SETTINGS_CATEGORIES } from "../settings/categories";
import GeneralSettings from "../settings/General";
import ChatSettings from "../settings/ChatSettings";
import VoiceSettings from "../settings/VoiceSettings";
import AiPreferences from "../settings/AiPreferences";
import DocumentSettings from "../settings/DocumentSettings";
import PrivacySettings from "../settings/PrivacySettings";
import ProfileSettings from "../settings/ProfileSettings";
import Logout from "../ui/Logout";

const MOBILE_VIEWS = {
  general: GeneralSettings,
  chat: ChatSettings,
  voice: VoiceSettings,
  ai: AiPreferences,
  documents: DocumentSettings,
  privacy: PrivacySettings,
  account: ProfileSettings,
};

const MobileProfile = () => {
  const storedUser = useSelector((state) => state.auth.user);
  const [activeView, setActiveView] = useState("menu");

  const email = storedUser?.email || "";
  const fullName =
    storedUser?.name ||
    storedUser?.fullName ||
    email.split("@")[0] ||
    "Your name";
  const avatarUrl = storedUser?.avatar || "";

  const ActiveView = activeView !== "menu" ? MOBILE_VIEWS[activeView] : null;
  const activeLabel =
    SETTINGS_CATEGORIES.find((item) => item.id === activeView)?.label ||
    "Settings";

  return (
    <div className="flex min-h-[100dvh] w-full flex-col overflow-x-hidden bg-[var(--bg-main)] text-[var(--text-main)]">
      {/* Mobile Top Navigation Header */}
      <header className="sticky top-0 z-20 flex shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-main)]/95 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-md">
        {activeView !== "menu" ? (
          <button
            type="button"
            onClick={() => setActiveView("menu")}
            className="flex cursor-pointer items-center gap-1 rounded-lg py-1 pr-2 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--text-secondary)]"
          >
            <ChevronLeft size={18} />
            <span>Back</span>
          </button>
        ) : (
          <Link
            to="/"
            className="flex items-center gap-2 text-[var(--text-primary)]"
          >
            <ChevronLeft size={18} />
            <h1 className="font-heading text-base font-light tracking-wide">
              Settings
            </h1>
          </Link>
        )}

        <div className="truncate px-2 text-xs font-medium text-[var(--text-secondary)]">
          {activeView !== "menu" ? activeLabel : ""}
        </div>

        <div className="w-12 shrink-0" />
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden overflow-y-auto">
        {activeView === "menu" ? (
          <div className="mx-auto w-full max-w-lg space-y-5 p-4 pb-10">
            {/* Profile Card Summary Header */}
            <button
              type="button"
              onClick={() => setActiveView("account")}
              className="flex w-full cursor-pointer items-center gap-3.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)]/85 p-4 text-left backdrop-blur-md transition-colors hover:border-[var(--border-strong)] active:scale-[0.99]"
            >
              <div className="relative shrink-0">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-secondary)]">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={22} />
                  )}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-primary)]">
                  <span className="truncate">{fullName}</span>
                  <BadgeCheck
                    size={13}
                    className="shrink-0 text-[var(--google-blue)]"
                  />
                </h2>
                <p className="mt-0.5 truncate text-[11px] text-[var(--text-secondary)]">
                  {email || "Manage your account"}
                </p>
              </div>
              <ChevronRight
                size={16}
                className="shrink-0 text-[var(--text-secondary)]"
              />
            </button>

            {/* All 7 Settings Categories */}
            <div className="space-y-2">
              <h3 className="px-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                Settings
              </h3>
              <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)]/85 backdrop-blur-md">
                {SETTINGS_CATEGORIES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveView(item.id)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 p-3.5 text-left transition-colors hover:bg-[var(--bg-hover)] active:bg-[var(--chat-accent-soft)]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-secondary)] text-[var(--text-primary)]">
                          <Icon size={16} />
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-medium text-[var(--text-primary)]">
                            {item.label}
                          </div>
                          <div className="truncate text-[11px] text-[var(--text-muted)]">
                            {item.description}
                          </div>
                        </div>
                      </div>
                      <ChevronRight
                        size={15}
                        className="shrink-0 text-[var(--text-secondary)]"
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sign Out */}
            <div className="pt-1">
              <Logout />
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-2xl pb-10">
            {ActiveView && <ActiveView />}
          </div>
        )}
      </main>
    </div>
  );
};

export default MobileProfile;
