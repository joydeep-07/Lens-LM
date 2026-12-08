import React from "react";

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full">
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-secondary)]/80">
        {/* Left Side */}
        <p>
          &copy; {currentYear}{" "}
          <span className="text-[var(--text-main)] text-[10px] font-medium">
            LENS LM
          </span>
          . All rights reserved.
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          AI responses are generated from your uploaded documents. Check
          important info.
        </p>
        {/* Right Side */}
        <p>
          Developed by{" "}
          <a
            href="https://paulhere.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[var(--text-main)] text-[10px] hover:text-[var(--accent-primary)] transition-colors font-medium"
          >
            JOYDEEP PAUL
          </a>
        </p>
      </div>
    </footer>
  );
};

export default Footer;
