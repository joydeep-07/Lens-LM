import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import LazyImage from "../LazyImage";

const FOOTER_GROUPS = [
  {
    heading: "Documentation",
    links: [
      { label: "What is Lens LM?", to: "/docs/documentation/what-is-lens-lm" },
      {
        label: "Supported Formats",
        to: "/docs/documentation/supported-file-formats",
      },
      {
        label: "RAG & Chat",
        to: "/docs/documentation/asking-questions-and-rag",
      },
      { label: "Custom Rules", to: "/docs/documentation/what-are-rules" },
    ],
  },
  {
    heading: "Support",
    links: [
      { label: "FAQs", to: "/docs/support/frequently-asked-questions" },
      { label: "Upload Issues", to: "/docs/support/document-upload-issues" },
      { label: "Auth & Sessions", to: "/docs/support/authentication-issues" },
      {
        label: "Contact & Diagnostics",
        to: "/docs/support/contact-and-diagnostics",
      },
    ],
  },
  {
    heading: "Privacy & App",
    links: [
      {
        label: "Data Collection",
        to: "/docs/privacy/information-we-collect",
      },
      {
        label: "AI & Third Parties",
        to: "/docs/privacy/ai-processing-and-third-parties",
      },
      {
        label: "Retention & Deletion",
        to: "/docs/privacy/data-access-retention-deletion",
      },
      { label: "Open Lens LM", to: "/" },
    ],
  },
];

const DocsFooter = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      aria-label="Documentation footer"
      className="mt-10 mb-2 w-full rounded-sm border border-[var(--border-light)]/50 bg-[var(--bg-secondary)]/35 px-5 py-6 sm:px-7 sm:py-7"
    >
      {/* Top Row: Brand + Quick Navigation */}
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
        {/* Brand Column */}
        <div className="space-y-3 md:col-span-5">
          <Link to="/" className="inline-flex items-center gap-2.5 w-fit">
            <LazyImage
              src="/logo.svg"
              alt="Lens LM Logo"
              width={28}
              height={28}
              className="h-7 w-7 object-contain shrink-0"
            />
            <span className="font-heading text-lg font-light tracking-tight text-[var(--text-main)] leading-none">
              Lens L<span className="text-xs">M</span>
            </span>
          </Link>

          <p className="max-w-xs text-xs leading-relaxed text-[var(--text-secondary)]">
            AI-powered document research workspace for grounded answers, custom
            rules, and organized conversations.
          </p>

          <div className="pt-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-light)]/60 bg-[var(--bg-main)]/70 px-3 py-1.5 text-[11px] font-medium text-[var(--text-main)] transition-colors hover:border-[var(--google-blue)]/50 hover:text-[var(--google-blue)]"
            >
              <span>Launch Workspace</span>
              <ArrowUpRight size={12} />
            </Link>
          </div>
        </div>

        {/* Link Columns */}
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 md:col-span-7">
          {FOOTER_GROUPS.map((group) => (
            <div key={group.heading} className="space-y-2.5">
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                {group.heading}
              </h3>
              <ul className="space-y-1.5">
                {group.links.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="text-xs text-[var(--text-secondary)] transition-colors hover:text-[var(--google-blue)]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Legal & Attribution Row */}
      <div className="mt-7 flex flex-col gap-2 border-t border-[var(--border-light)]/40 pt-4 text-xs text-[var(--text-secondary)]/80 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[11px]">
          &copy; {currentYear}{" "}
          <span className="text-[10px] font-medium text-[var(--text-main)]">
            LENS LM
          </span>
          . All rights reserved.
        </p>

        <p className="text-[11px] text-[var(--text-muted)]">
          AI responses are generated from your uploaded documents. Check
          important info.
        </p>

        <p className="text-[11px]">
          Developed by{" "}
          <a
            href="https://paulhere.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[10px] font-medium text-[var(--text-main)] transition-colors hover:text-[var(--accent-primary)]"
          >
            JOYDEEP PAUL
          </a>
        </p>
      </div>
    </footer>
  );
};

export default DocsFooter;
