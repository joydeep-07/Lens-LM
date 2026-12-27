import React from "react";
import { FolderKanban } from "lucide-react";

const ComingSoonSettings = ({ icon: Icon = FolderKanban, label }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative select-none">
      
      <div className="relative z-10 flex flex-col items-center max-w-sm">
        {/* Dynamic Icon Container */}
        <div className="group relative mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/60">
          <Icon className="relative z-10 h-6 w-6 text-[var(--icon-muted)] transition-colors group-hover:text-[var(--icon-primary)]" />
        </div>

        {/* Title */}
        <h4 className="font-heading text-lg font-light tracking-tight text-[var(--text-primary)]">
          {label} Settings
        </h4>

        {/* Subtitle */}
        <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-[var(--text-muted)]">
          Options for{" "}
          <span className="font-medium text-[var(--text-main)]">{label}</span>{" "}
          are currently being developed and will be available in an upcoming
          update.
        </p>
      </div>
    </div>
  );
};

export default ComingSoonSettings;
