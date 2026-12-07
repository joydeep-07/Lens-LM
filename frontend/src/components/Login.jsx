import { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowUpRight,
  LoaderCircle,
} from "lucide-react";
import { useDispatch } from "react-redux";

import api from "../api/axios";
import endpoints from "../api/endpoints";
import { loginSuccess } from "../redux/authSlice";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Login = ({
  onSuccess,
  onSwitchToRegister,
  onLoadingChange,
  onFieldChange,
  className = "",
}) => {
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateLoading = (nextLoading) => {
    setLoading(nextLoading);
    onLoadingChange?.(nextLoading);
  };

  const clearFeedback = () => {
    if (error) setError("");
    if (message) setMessage("");
    onFieldChange?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    onFieldChange?.();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!emailRegex.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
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

      dispatch(loginSuccess({ user, token }));
      setMessage(response.data?.message || "Login successful.");

      if (onSuccess) {
        onSuccess({ user, token });
      } else {
        window.location.assign("/");
      }
    } catch (err) {
      setError(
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
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        {/* EMAIL INPUT */}
        <div>
          <label
            htmlFor="login-email"
            className="mb-2 block text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)]"
          >
            Email Address
          </label>

          <div className="group relative">
            <Mail
              size={14}
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-300 group-focus-within:text-[var(--google-blue)]"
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
              placeholder="Enter your registered email"
              autoComplete="email"
              required
              disabled={loading}
              className="w-full border-b border-[var(--border-light)] bg-transparent py-3 pl-7 pr-2 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-all duration-300 focus:border-[var(--google-blue)]"
            />
          </div>
        </div>

        {/* PASSWORD INPUT */}
        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)]"
          >
            Password
          </label>

          <div className="group relative">
            <Lock
              size={14}
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-300 group-focus-within:text-[var(--google-blue)]"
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
              className="w-full border-b border-[var(--border-light)] bg-transparent py-3 pl-7 pr-9 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-all duration-300 focus:border-[var(--google-blue)]"
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              disabled={loading}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-main)] disabled:opacity-50"
            >
              {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={loading}
          className="group relative mt-1 flex w-full items-center justify-between overflow-hidden rounded-sm bg-gradient-to-r from-[var(--google-blue)] to-[#1a73e8] px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white shadow-md shadow-[var(--google-blue)]/20 transition-all duration-300 hover:shadow-lg hover:shadow-[var(--google-blue)]/30 hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="relative z-10 flex items-center gap-2">
            {loading && <LoaderCircle size={14} className="animate-spin" />}
            {loading ? "Signing In..." : "Sign In"}
          </span>

          {!loading && (
            <ArrowUpRight
              size={15}
              className="relative z-10 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            />
          )}

          <div className="absolute inset-0 bg-white/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        </button>
      </form>

      {/* SUCCESS MESSAGE */}
      {message && (
        <p
          role="status"
          aria-live="polite"
          className="mt-4 text-xs leading-relaxed text-[var(--google-green)]"
        >
          {message}
        </p>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <p
          role="alert"
          aria-live="assertive"
          className="mt-4 text-xs leading-relaxed text-red-500"
        >
          {error}
        </p>
      )}

      {/* SWITCH TO REGISTER */}
      {onSwitchToRegister && (
        <div className="mt-5 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
          <span>New to Lens LM?</span>
          <button
            type="button"
            onClick={onSwitchToRegister}
            disabled={loading}
            className="text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--google-blue)] hover:underline disabled:opacity-50"
          >
            Create an account
          </button>
        </div>
      )}
    </div>
  );
};

export default Login;
