import React from "react";
import { FolderKanban } from "lucide-react";

const ComingSoonSettings = ({ icon: Icon = FolderKanban, label }) => {
  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative select-none">
      
      <div className="relative z-10 flex flex-col items-center max-w-sm">
        {/* Dynamic Icon Container */}
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3 relative group">
          <div className="absolute inset-0 rounded-2xl bg-[var(--bg-card)]/60 border border-[var(--border-light)]/20 opacity-60 group-hover:opacity-100 transition-opacity" />
          <Icon className="w-6 h-6 text-[var(--text-secondary)] group-hover:text-[var(--text-main)] transition-colors relative z-10" />
        </div>

        {/* Title */}
        <h4 className="text-base font-heading font-light text-[var(--text-main)] tracking-wider">
          {label} Settings
        </h4>

        {/* Subtitle */}
        <p className="text-xs max-w-xs mt-1.5 text-[var(--text-secondary)] leading-relaxed opacity-75">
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
