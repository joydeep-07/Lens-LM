import { useState } from "react";
import { Mail, Lock, Eye, EyeOff, Check, LoaderCircle } from "lucide-react";
import { useDispatch } from "react-redux";
import { FcGoogle } from "react-icons/fc";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { loginSuccess } from "../redux/authSlice";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBERED_EMAIL_KEY = "lens_lm_remembered_email";

const GoogleDots = () => (
  <span className="inline-flex items-center gap-1" aria-hidden="true">
    <span className="h-2 w-2 rounded-full bg-[var(--google-blue)]" />
    <span className="h-2 w-2 rounded-full bg-[var(--google-red)]" />
    <span className="h-2 w-2 rounded-full bg-[var(--google-yellow)]" />
    <span className="h-2 w-2 rounded-full bg-[var(--google-green)]" />
  </span>
);

const Login = ({
  onSuccess,
  onSwitchToRegister,
  onLoadingChange,
  onFieldChange,
  onSocialAction,
  className = "",
}) => {
  const dispatch = useDispatch();

  const [email, setEmail] = useState(() => {
    try {
      return localStorage.getItem(REMEMBERED_EMAIL_KEY) || "";
    } catch {
      return "";
    }
  });
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => {
    try {
      return Boolean(localStorage.getItem(REMEMBERED_EMAIL_KEY));
    } catch {
      return false;
    }
  });

  const [loading, setLoading] = useState(false);
  // Single state for both errors and success/info messages:
  // { type: "error" | "success", text: string } | null
  const [feedback, setFeedback] = useState(null);

  const updateLoading = (nextLoading) => {
    setLoading(nextLoading);
    onLoadingChange?.(nextLoading);
  };

  const clearFeedback = () => {
    if (feedback) setFeedback(null);
    onFieldChange?.();
  };

  const showError = (text) => setFeedback({ type: "error", text });
  const showMessage = (text) => setFeedback({ type: "success", text });

 const handleGoogleClick = () => {
   if (loading) return;
   clearFeedback();
   showMessage("Google sign-in is coming soon. Please sign in with email.");
 };

  const handleForgotPassword = () => {
    if (loading) return;
    clearFeedback();
    showMessage(
      "Password reset is not enabled yet. Please contact support for help.",
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    clearFeedback();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      showError("Please enter your email address.");
      return;
    }

    if (!emailRegex.test(normalizedEmail)) {
      showError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      showError("Please enter your password.");
      return;
    }

    updateLoading(true);

    try {
      const response = await api.post(endpoints.login, {
        email: normalizedEmail,
        password,
      });

      const user = response.data?.user;
      const token = response.data?.token;

      if (!user) {
        throw new Error(
          "Login response did not contain user information. Check your backend response.",
        );
      }

      try {
        if (rememberMe) {
          localStorage.setItem(REMEMBERED_EMAIL_KEY, normalizedEmail);
        } else {
          localStorage.removeItem(REMEMBERED_EMAIL_KEY);
        }
      } catch {
        // Ignore storage errors
      }

      dispatch(loginSuccess({ user, token }));
      showMessage(response.data?.message || "Login successful.");

      if (onSuccess) {
        onSuccess({ user, token });
      } else {
        window.location.assign("/");
      }
    } catch (err) {
      showError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          "Unable to sign in. Please check your credentials and try again.",
      );
    } finally {
      updateLoading(false);
    }
  };

  return (
    <div className={className}>
      {/* GOOGLE SIGN IN */}
      <button
        type="button"
        onClick={handleGoogleClick}
        disabled={loading}
        className="flex h-10 w-full items-center justify-center gap-2.5 rounded-sm border border-[var(--border-subtle)]/50 bg-[var(--bg-input)] px-4 text-[13px] font-medium text-[var(--text-main)] transition-colors duration-200 hover:bg-[var(--bg-hover)] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <FcGoogle size={20} />
        <span>Continue with Google</span>
      </button>

      {/* DIVIDER */}
      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-[var(--border-light)]" />
        <span className="text-[11px] font-medium text-[var(--text-muted)]">
          or sign in with email
        </span>
        <span className="h-px flex-1 bg-[var(--border-light)]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* EMAIL INPUT */}
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-[12px] font-semibold text-[var(--text-main)]"
          >
            Email address
          </label>

          <div className="group relative">
            <Mail
              size={15}
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-200 group-focus-within:text-[var(--accent-primary)]"
            />

            <input
              id="login-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFeedback();
              }}
              placeholder="elena@researchlab.org"
              autoComplete="email"
              required
              disabled={loading}
              className="h-10 w-full rounded-none border-0 border-b border-[var(--border-light)] bg-transparent pl-7 pr-2 text-[13px] text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-colors duration-200 focus:border-[var(--accent-primary)] disabled:opacity-60"
            />
          </div>
        </div>

        {/* PASSWORD INPUT */}
        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-[12px] font-semibold text-[var(--text-main)]"
          >
            Password
          </label>

          <div className="group relative">
            <Lock
              size={15}
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-200 group-focus-within:text-[var(--accent-primary)]"
            />

            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                clearFeedback();
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              disabled={loading}
              className="h-10 w-full rounded-none border-0 border-b border-[var(--border-light)] bg-transparent pl-7 pr-9 text-[13px] text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-colors duration-200 focus:border-[var(--accent-primary)] disabled:opacity-60"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={loading}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-[var(--text-muted)] transition-colors hover:text-[var(--text-main)] disabled:opacity-50"
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>

        {/* REMEMBER ME & FORGOT PASSWORD */}
        <div className="flex items-center justify-between pt-0.5">
          <label className="inline-flex cursor-pointer items-center gap-2 select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={loading}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={`flex h-4 w-4 items-center justify-center rounded-[4px] border transition-colors duration-200 ${
                rememberMe
                  ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--main)]"
                  : "border-[var(--border-light)] bg-[var(--bg-input)] text-transparent"
              }`}
            >
              <Check size={11} strokeWidth={3} />
            </span>
            <span className="text-[12px] text-[var(--text-main)]">
              Remember me
            </span>
          </label>

          <button
            type="button"
            onClick={handleForgotPassword}
            disabled={loading}
            className="text-[12px] text-[var(--text-secondary)] underline underline-offset-2 transition-colors hover:text-[var(--text-main)] disabled:opacity-50"
          >
            Forgot password?
          </button>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 text-[13px] font-semibold text-[var(--main)] transition-all duration-200 hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <LoaderCircle size={15} className="animate-spin" />}
          <span>{loading ? "Signing In..." : "Sign In"}</span>
        </button>
      </form>

      {/* UNIFIED FEEDBACK (MESSAGES & ERRORS) */}
      {feedback && (
        <p
          role={feedback.type === "error" ? "alert" : "status"}
          aria-live={feedback.type === "error" ? "assertive" : "polite"}
          className={`mt-3.5 text-center text-xs leading-relaxed ${
            feedback.type === "error"
              ? "text-[var(--google-red)]"
              : "text-[var(--google-green)]"
          }`}
        >
          {feedback.text}
        </p>
      )}

      {/* SWITCH TO REGISTER */}
      {onSwitchToRegister && (
        <p className="mt-3 text-center text-[12px] text-[var(--text-secondary)]">
          Don&apos;t have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToRegister}
            disabled={loading}
            className="font-semibold text-[var(--text-main)] underline underline-offset-2 transition-colors hover:text-[var(--accent-primary)] disabled:opacity-50"
          >
            Create an account
          </button>
        </p>
      )}
    </div>
  );
};

export default Login;
