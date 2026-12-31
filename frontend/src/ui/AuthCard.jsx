import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Sparkles, Lock } from "lucide-react";

import Logo from "../components/Logo";
import Login from "../components/Login";
import Register from "../components/Register";
import Doodle from "./Doodle";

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

  const handleSocialAction = (msg) => {
    onSocialMessageChange?.(msg);
  };

  return (
    <div
      aria-busy={loading}
      className={`relative w-full max-w-md md:max-w-6xl md:h-[590px] md:max-h-[calc(100dvh-2.5rem)] overflow-hidden rounded-3xl md:border-t-2 border-t-[var(--google-blue)] bg-[var(--bg-main)] text-[var(--text-main)] backdrop-blur-xl ${className}`}
    >
      <div className="flex justify-between h-full ">
        {/* LEFT COLUMN (DESKTOP ONLY) */}
        <div className="relative hidden w-1/3 md:flex h-full flex-col justify-between p-5 ">
          <div className="border border-[var(--border-subtle)]/50 h-full overflow-hidden rounded-xl"> <Doodle/> </div>
        </div>

        {/* RIGHT COLUMN (FORM) */}
        <div className="px-6 w-full md:w-2/3 pt-6 pb-4 sm:px-8 sm:pt-8 sm:pb-5 md:px-9 md:pt-7 md:pb-4 bg-[var(--bg-main)] text-[var(--text-main)] flex flex-col justify-between md:h-full md:overflow-y-auto">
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

            {/* LOGIN / REGISTER TABS */}
            <div
              role="tablist"
              aria-label="Authentication mode"
              className="mb-5 grid grid-cols-2 border-b border-[var(--border-light)]/40"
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
                  <div className="mb-5">
                    <h1 className="font-heading text-2xl sm:text-[28px] font-normal leading-tight tracking-tight text-[var(--text-main)]">
                      Welcome back
                    </h1>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Sign in to your Lens LM workspace to continue.
                    </p>
                  </div>

                  <Login
                    onLoadingChange={onLoadingChange}
                    onFieldChange={handleFieldChange}
                    onSocialAction={handleSocialAction}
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
                  <div className="mb-4">
                    <h1 className="font-heading text-2xl sm:text-[28px] font-normal leading-tight tracking-tight text-[var(--text-main)]">
                      Create your account
                    </h1>
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">
                      Get started with Lens LM in under a minute.
                    </p>
                  </div>

                  <Register
                    onLoadingChange={onLoadingChange}
                    onFieldChange={handleFieldChange}
                    onSocialAction={handleSocialAction}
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
                className="mt-4 text-center text-xs leading-relaxed text-[var(--accent-primary)]"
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
