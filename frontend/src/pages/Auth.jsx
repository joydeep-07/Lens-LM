import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Lock,
  CheckCircle2,
} from "lucide-react";

import Logo from "../components/Logo";
import Login from "../components/Login";
import Register from "../components/Register";
import StatusBadge from "../ui/StatusBadge";

const AUTH_MODES = [
  { id: "login", label: "Sign In" },
  { id: "register", label: "Register" },
];

const Auth = ({ className = "" }) => {
  const [authMode, setAuthMode] = useState("login");
  const [loading, setLoading] = useState(false);
  const [socialMessage, setSocialMessage] = useState("");

  const isLogin = authMode === "login";

  const handleModeChange = (mode) => {
    if (loading || authMode === mode) return;
    setSocialMessage("");
    setAuthMode(mode);
  };

  return (
    <div
      className={`flex flex-col justify-between min-h-dvh bg-[var(--bg-main)] text-[var(--text-main)] ${className}`}
    >
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 w-full bg-[var(--bg-main)]/85 backdrop-blur-md px-3.5 sm:px-6 py-2.5 sm:py-3">
        <div className="mx-auto grid w-full grid-cols-2 md:grid-cols-3 items-center gap-2 sm:gap-4">
          {/* LOGO AND TITLE */}
          <div className="flex items-center justify-start gap-2 md:gap-3 shrink-0">
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center shrink-0">
              <img
                src="/logo.svg"
                alt="Lens LM Logo"
                className="h-7 w-7 md:h-9 md:w-9 object-contain"
              />
            </div>

            <span className="font-heading text-lg sm:text-xl font-light tracking-tight text-[var(--text-main)] leading-none">
              Lens LM
            </span>
          </div>

          {/* CENTER: NAVIGATION LINKS (DESKTOP) */}
          <div className="hidden md:flex items-center justify-center gap-6 text-xs text-[var(--text-secondary)]">
            <a
              href="#docs"
              className="font-medium tracking-wider hover:text-[var(--google-blue)] transition-colors"
            >
              Documentation
            </a>

            <a
              href="#support"
              className="font-medium tracking-wider hover:text-[var(--google-blue)] transition-colors"
            >
              Support
            </a>

            <a
              href="#privacy"
              className="font-medium tracking-wider hover:text-[var(--google-blue)] transition-colors"
            >
              Privacy
            </a>
          </div>

          {/* RIGHT: STATUS BADGE */}
          <div className="flex items-center justify-end">
            <StatusBadge />
          </div>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="flex-1 flex items-center justify-center px-3.5 py-5 sm:px-6 sm:py-8">
        <div className="relative w-full max-w-md md:max-w-6xl overflow-hidden rounded-xl sm:rounded-2xl border border-[var(--border-light)] border-t-[3px] border-t-[var(--google-blue)] bg-[var(--bg-main)] shadow-xl sm:shadow-2xl backdrop-blur-xl">
          <div className="grid grid-cols-1 md:grid-cols-[0.8fr_1.2fr]">
            {/* LEFT COLUMN (DESKTOP) */}
            <div className="relative hidden md:flex flex-col justify-between border-r border-[var(--border-light)] bg-[var(--bg-secondary)] p-8">
              <div>
                <div className="mb-8 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-light)] bg-[var(--bg-card)] text-[var(--google-blue)] shadow-sm shrink-0">
                    <ShieldCheck size={14} />
                  </span>

                  <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-[var(--text-secondary)]">
                    Secure Gateway
                  </span>
                </div>

                <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-[var(--google-blue)] font-semibold">
                  01 / Account Access
                </p>

                <h2 className="text-[var(--text-main)] font-heading text-4xl mb-4 tracking-tight">
                  Lens LM.
                </h2>

                <p className="text-xs leading-relaxed text-[var(--text-secondary)] max-w-xs">
                  Access your intelligent visual workspace securely with
                  advanced end-to-end encryption and fast authentication
                  protocols.
                </p>
              </div>

              <div className="flex justify-center my-6">
                <Logo />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[var(--border-light)]">
                <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                  <Sparkles
                    size={12}
                    className="text-[var(--google-yellow)] shrink-0"
                  />
                  <span className="truncate">Fast & Secure</span>
                </div>

                <div className="flex items-center gap-2 text-[10px] text-[var(--text-muted)]">
                  <Lock
                    size={12}
                    className="text-[var(--google-green)] shrink-0"
                  />
                  <span className="truncate">Encrypted</span>
                </div>
              </div>

              {/* DECORATIVE WATERMARK */}
              <span className="pointer-events-none absolute bottom-4 right-6 select-none opacity-5 text-[100px] font-bold leading-none text-[var(--text-main)]/[0.03]">
                01
              </span>
            </div>

            {/* RIGHT COLUMN (FORM) */}
            <div className="p-5 sm:p-8 md:p-9 bg-[var(--bg-card)] flex flex-col justify-between">
              <div>
                {/* COMPACT MOBILE GATEWAY STRIP */}
                <div className="md:hidden mb-4 pb-3.5 border-b border-[var(--border-light)]/70 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-light)] bg-[var(--bg-secondary)] text-[var(--google-blue)] shrink-0">
                      <ShieldCheck size={13} />
                    </span>
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[var(--google-blue)] leading-none">
                        01 / Secure Gateway
                      </p>
                      <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                        End-to-end encrypted workspace
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 rounded-full border border-[var(--border-light)]/70 bg-[var(--bg-secondary)] px-2.5 py-1 text-[10px] text-[var(--text-muted)] shrink-0">
                    <Lock size={10} className="text-[var(--google-green)]" />
                    <span>SSL</span>
                  </div>
                </div>

                {/* FORM HEADER */}
                <div className="mb-4 sm:mb-5">
                  <div className="mb-1.5 sm:mb-3 flex items-center justify-between">
                    <h1 className="text-xs sm:text-[9px] font-semibold sm:font-medium uppercase tracking-[0.2em] sm:tracking-[0.25em] text-[var(--text-main)] sm:text-[var(--text-secondary)]">
                      {isLogin ? "Member Sign In" : "Create Account"}
                    </h1>

                    <ArrowUpRight
                      size={14}
                      className="text-[var(--text-muted)] shrink-0"
                    />
                  </div>

                  <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
                    {isLogin
                      ? "Sign in with your registered email address and password to access your workspace."
                      : "Create a new Lens LM account using your email address and a secure password."}
                  </p>
                </div>

                {/* LOGIN / REGISTER TOGGLE */}
                <div
                  role="tablist"
                  aria-label="Authentication mode"
                  className="mb-5 sm:mb-6 grid grid-cols-2 gap-1 rounded-md border border-[var(--border-light)] bg-[var(--bg-secondary)] p-1"
                >
                  {AUTH_MODES.map((mode) => {
                    const isActive = authMode === mode.id;

                    return (
                      <button
                        key={mode.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        disabled={loading}
                        onClick={() => handleModeChange(mode.id)}
                        className={`relative z-10 rounded-sm py-2.5 sm:py-2 text-[11px] sm:text-[10px] font-semibold uppercase tracking-[0.18em] sm:tracking-[0.2em] transition-colors duration-200 disabled:cursor-not-allowed cursor-pointer ${
                          isActive
                            ? "text-[var(--text-main)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="authModePill"
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 32,
                            }}
                            className="absolute inset-0 -z-10 rounded-sm border border-[var(--border-light)] bg-[var(--bg-main)] shadow-xs"
                          />
                        )}
                        {mode.label}
                      </button>
                    );
                  })}
                </div>

                {/* AUTHENTICATION FORM */}
                <AnimatePresence mode="wait">
                  {isLogin ? (
                    <motion.div
                      key="login-view"
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Login
                        onLoadingChange={setLoading}
                        onFieldChange={() => {
                          if (socialMessage) setSocialMessage("");
                        }}
                        onSwitchToRegister={() => handleModeChange("register")}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="register-view"
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Register
                        onLoadingChange={setLoading}
                        onFieldChange={() => {
                          if (socialMessage) setSocialMessage("");
                        }}
                        onSwitchToLogin={() => handleModeChange("login")}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* SOCIAL PLACEHOLDER FEEDBACK */}
                {socialMessage && (
                  <p
                    role="status"
                    aria-live="polite"
                    className="mt-4 text-xs leading-relaxed text-[var(--google-blue)]"
                  >
                    {socialMessage}
                  </p>
                )}
              </div>

              {/* MOBILE TRUST FOOTER INSIDE CARD */}
              <div className="md:hidden mt-6 pt-3.5 border-t border-[var(--border-light)]/70 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                <div className="flex items-center gap-1.5">
                  <Sparkles
                    size={11}
                    className="text-[var(--google-yellow)] shrink-0"
                  />
                  <span>Fast & Secure</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Lock
                    size={11}
                    className="text-[var(--google-green)] shrink-0"
                  />
                  <span>256-bit Encrypted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="w-full border-t border-[var(--border-light)]/30 py-3.5 sm:py-4 px-4 sm:px-6 text-xs text-[var(--text-secondary)]">
        <div className="mx-auto flex w-full max-w-7xl flex-col-reverse md:flex-row items-center justify-between gap-2.5 sm:gap-4 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-1.5 text-[11px] text-[var(--text-muted)] sm:text-[var(--text-secondary)]">
            <CheckCircle2
              size={13}
              className="text-[var(--google-green)] shrink-0"
            />
            <span>
              © {new Date().getFullYear()} Lens LM Inc. All rights reserved.
            </span>
          </div>

          <div className="flex items-center justify-center gap-5 sm:gap-6 text-[11px] flex-wrap">
            <a
              href="#terms"
              className="py-1 hover:text-[var(--google-blue)] transition-colors"
            >
              Terms
            </a>

            <a
              href="#privacy"
              className="py-1 hover:text-[var(--google-blue)] transition-colors"
            >
              Privacy
            </a>

            <a
              href="#security"
              className="py-1 hover:text-[var(--google-blue)] transition-colors"
            >
              Security
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Auth;
