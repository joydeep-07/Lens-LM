import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Sparkles, Lock } from "lucide-react";

import Logo from "../components/Logo";
import Login from "../components/Login";
import Register from "../components/Register";

const AUTH_MODES = [
  { id: "login", label: "Sign In" },
  { id: "register", label: "Register" },
];

const AuthCard = ({
  authMode = "login",
  onModeChange,
  loading = false,
  onLoadingChange,
  socialMessage = "",
  onSocialMessageChange,
  className = "",
}) => {
  const isLogin = authMode === "login";

  const handleFieldChange = () => {
    if (socialMessage && onSocialMessageChange) {
      onSocialMessageChange("");
    }
  };

  return (
    <div
      className={`relative w-full max-w-md md:max-w-6xl md:h-[500px] overflow-hidden rounded-3xl  md:border-t-2 border-t-[var(--google-blue)] bg-[var(--bg-main)] text-[var(--text-main)] backdrop-blur-xl ${className}`}
    >
      <div className="grid h-full grid-cols-1 md:grid-cols-[0.8fr_1.2fr]">
        {/* LEFT COLUMN (DESKTOP ONLY) */}
        <div className="relative hidden md:flex h-full flex-col justify-between border-r border-[var(--border-light)] bg-[var(--bg-secondary)] p-8">
          <div>
            <div className="mb-8 flex items-center gap-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--border-light)] bg-[var(--bg-main)] text-[var(--google-blue)] shrink-0">
                <ShieldCheck size={14} />
              </span>
              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                Workspace Access
              </span>
            </div>

            <span className="font-heading text-base sm:text-2xl font-light tracking-tight text-[var(--text-main)] leading-none whitespace-nowrap">
              Lens L<span className="text-xs sm:text-sm">M</span>
            </span>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)] max-w-xs">
              Sign in to your visual workspace to continue your projects and
              saved sessions.
            </p>
          </div>

          <div className="flex justify-center my-6">
            <Logo />
          </div>

          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
            <span className="flex items-center gap-1.5">
              <Sparkles size={12} className="text-[var(--google-yellow)]" />
              Fast Sync
            </span>
            <span className="flex items-center gap-1.5">
              <Lock size={12} className="text-[var(--google-green)]" />
              Encrypted
            </span>
          </div>
        </div>

        {/* RIGHT COLUMN (FORM) */}
        <div className="p-6 sm:p-8 md:p-9 bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col justify-between md:h-full md:overflow-y-auto">
          <div>
            {/* SIMPLE MOBILE BRAND HEADER */}
            <div className="md:hidden mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <img src="./logo.svg" className="w-4" alt="" />
                <span className="font-heading text-base sm:text-2xl font-light tracking-tight text-[var(--text-main)] leading-none whitespace-nowrap">
                  Lens L<span className="text-xs sm:text-sm">M</span>
                </span>
              </div>

              <span className="text-[11px] text-[var(--text-muted)]">
                {isLogin ? "Welcome back" : "Get started"}
              </span>
            </div>

            {/* DESKTOP FORM HEADER (HIDDEN ON MOBILE TO REDUCE CLUTTER) */}
            <div className="hidden md:block mb-5">
              <h1 className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--text-main)] mb-1.5">
                {isLogin ? "Member Sign In" : "Create Account"}
              </h1>
              <p className="text-xs text-[var(--text-secondary)]">
                {isLogin
                  ? "Enter your email and password to access your workspace."
                  : "Create an account with your email and a password."}
              </p>
            </div>

            {/* LOGIN / REGISTER TABS */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mb-6 grid grid-cols-2 border-b border-[var(--border-light)]/40"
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
                    onClick={() => onModeChange?.(mode.id)}
                    className={`relative py-2.5 text-xs font-medium tracking-wide transition-colors duration-200 disabled:cursor-not-allowed cursor-pointer ${
                      isActive
                        ? "text-[var(--text-main)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-main)]"
                    }`}
                  >
                    {mode.label}

                    {isActive && (
                      <motion.span
                        layoutId="authModeUnderline"
                        transition={{ duration: 0.2, ease: "easeInOut" }}
                        className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-[var(--google-blue)]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* AUTHENTICATION FORM */}
            <AnimatePresence mode="wait">
              {isLogin ? (
                <motion.div
                  key="login-view"
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 6 }}
                  transition={{ duration: 0.18 }}
                >
                  <Login
                    onLoadingChange={onLoadingChange}
                    onFieldChange={handleFieldChange}
                    onSwitchToRegister={() => onModeChange?.("register")}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="register-view"
                  initial={{ opacity: 0, x: 6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  transition={{ duration: 0.18 }}
                >
                  <Register
                    onLoadingChange={onLoadingChange}
                    onFieldChange={handleFieldChange}
                    onSwitchToLogin={() => onModeChange?.("login")}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* SOCIAL PLACEHOLDER FEEDBACK */}
            {socialMessage && (
              <p
                role="status"
                aria-live="polite"
                className="mt-4 text-xs leading-relaxed text-[var(--accent-primary)]"
              >
                {socialMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthCard;
