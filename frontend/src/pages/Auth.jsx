import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ShieldCheck,
  Sparkles,
  Lock,
  CheckCircle2,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaFacebook, FaApple } from "react-icons/fa";
import { FaMeta } from "react-icons/fa6";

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

  // Social login placeholders until OAuth is configured.
  const handleSocialLogin = (provider) => {
    setSocialMessage(
      `${provider} authentication is not configured yet. Please use email and password.`,
    );
  };

  return (
    <div
      className={`flex flex-col justify-between min-h-screen bg-[var(--bg-main)] text-[var(--text-main)] ${className}`}
    >
      {/* NAVBAR */}
      <nav className="w-full bg-[var(--bg-main)]/85 backdrop-blur-md sticky top-0 z-50 px-4 sm:px-6 py-3">
        <div className="w-full mx-auto flex items-center justify-between gap-4">
          {/* LOGO AND TITLE */}
          <div className="flex items-center gap-1 md:gap-3 justify-start shrink-0">
            <div className="flex h-10 w-10 items-center justify-center shrink-0">
              <img
                src="/logo.svg"
                alt="Logo"
                className="md:w-9 w-7 md:h-9 h-7 object-contain"
              />
            </div>

            <div>
              <span className="font-heading text-xl font-light tracking-tight text-[var(--text-main)] block leading-none">
                Lens LM
              </span>
            </div>
          </div>

          {/* CENTER: NAVIGATION LINKS (HIDDEN ON MOBILE) */}
          <div className="hidden md:flex items-center justify-center gap-6 text-xs text-[var(--text-secondary)]">
            <a
              href="#docs"
              className="hover:text-[var(--google-blue)] text-xs font-medium tracking-wider transition-colors"
            >
              Documentation
            </a>

            <a
              href="#support"
              className="hover:text-[var(--google-blue)] text-xs font-medium tracking-wider transition-colors"
            >
              Support
            </a>

            <a
              href="#privacy"
              className="hover:text-[var(--google-blue)] text-xs font-medium tracking-wider transition-colors"
            >
              Privacy
            </a>
          </div>

          {/* STATUS BADGE */}
          <StatusBadge />
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <div className="flex-1 flex items-center justify-center px-4 py-4 sm:py-6">
        <div className="relative w-full max-w-6xl overflow-hidden rounded-2xl border border-[var(--border-light)] border-t-[3px] border-t-[var(--google-blue)] bg-[var(--bg-main)] shadow-2xl backdrop-blur-xl">
          <div className="grid grid-cols-1 md:grid-cols-[0.8fr_1.2fr]">
            {/* LEFT COLUMN */}
            <div className="relative flex flex-col justify-between border-b border-[var(--border-light)] bg-[var(--bg-secondary)] p-6 sm:p-8 md:border-b-0 md:border-r">
              <div>
                <div className="mb-6 sm:mb-8 flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-light)] bg-[var(--bg-card)] text-[var(--google-blue)] shadow-sm shrink-0">
                    <ShieldCheck size={14} />
                  </span>

                  <span className="text-[9px] font-medium uppercase tracking-[0.25em] text-[var(--text-secondary)]">
                    Secure Gateway
                  </span>
                </div>

                <p className="mb-2 sm:mb-3 text-[10px] uppercase tracking-[0.3em] text-[var(--google-blue)] font-semibold">
                  01 / Account Access
                </p>

                <h2 className="text-[var(--text-main)] font-heading text-2xl sm:text-3xl md:text-4xl mb-3 sm:mb-4 tracking-tight">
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

              <div className="space-y-6">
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
              </div>

              {/* DECORATIVE WATERMARK */}
              <span className="pointer-events-none absolute bottom-4 right-6 select-none opacity-5 text-[100px] font-bold leading-none text-[var(--text-main)]/[0.03]">
                01
              </span>
            </div>

            {/* RIGHT COLUMN */}
            <div className="p-6 sm:p-8 md:p-9 bg-[var(--bg-card)] flex flex-col justify-between">
              <div>
                {/* FORM HEADER */}
                <div className="mb-5">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-[9px] font-medium uppercase tracking-[0.25em] text-[var(--text-secondary)]">
                      {isLogin ? "Member Sign In" : "Create Account"}
                    </p>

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
                  className="mb-6 grid grid-cols-2 gap-1 rounded-sm border border-[var(--border-light)] bg-[var(--bg-secondary)] p-1"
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
                        className={`relative z-10 rounded-xs py-2 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors duration-200 disabled:cursor-not-allowed ${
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
                            className="absolute inset-0 -z-10 rounded-xs border border-[var(--border-light)] bg-[var(--bg-main)] shadow-xs"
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
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.25 }}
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
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.25 }}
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

            
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="w-full py-4 px-4 sm:px-6 text-xs text-[var(--text-secondary)]">
        <div className="w-full mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <CheckCircle2
              size={14}
              className="text-[var(--google-green)] shrink-0"
            />

            <span>
              © {new Date().getFullYear()} Lens LM Inc. All rights reserved.
            </span>
          </div>

          <div className="flex items-center justify-center gap-4 sm:gap-6 text-[11px] flex-wrap">
            <a
              href="#terms"
              className="hover:text-[var(--google-blue)] transition-colors"
            >
              Terms of Service
            </a>

            <a
              href="#privacy"
              className="hover:text-[var(--google-blue)] transition-colors"
            >
              Privacy Policy
            </a>

            <a
              href="#security"
              className="hover:text-[var(--google-blue)] transition-colors"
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
