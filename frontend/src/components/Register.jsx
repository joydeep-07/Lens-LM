import { useState } from "react";
import {
  User,
  Mail,
  Lock,
  KeyRound,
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
const PASSWORD_MIN_LENGTH = 8;

const Register = ({
  onSuccess,
  onSwitchToLogin,
  onLoadingChange,
  onFieldChange,
  className = "",
}) => {
  const dispatch = useDispatch();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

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

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }

    if (trimmedName.length > 100) {
      setError("Name must be 100 characters or fewer.");
      return;
    }

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (!emailRegex.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < PASSWORD_MIN_LENGTH) {
      setError(
        `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`,
      );
      return;
    }

    if (password.length > 128) {
      setError("Password must be 128 characters or fewer.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    updateLoading(true);

    try {
      const response = await api.post(endpoints.register, {
        name: trimmedName,
        email: normalizedEmail,
        password,
      });

      const user = response.data?.user;
      const token = response.data?.token;

      if (!user) {
        throw new Error(
          "Registration response did not contain user information. Check your backend response.",
        );
      }

      dispatch(loginSuccess({ user, token }));
      setMessage(response.data?.message || "Account created successfully.");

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
          "Unable to create your account. Please try again.",
      );
    } finally {
      updateLoading(false);
    }
  };

  return (
    <div className={className}>
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {/* FULL NAME INPUT */}
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)]"
          >
            Full Name
          </label>

          <div className="group relative">
            <User
              size={14}
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-300 group-focus-within:text-[var(--google-blue)]"
            />

            <input
              id="register-name"
              name="name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                clearFeedback();
              }}
              placeholder="Enter your full name"
              autoComplete="name"
              maxLength={100}
              required
              disabled={loading}
              className="w-full border-b border-[var(--border-light)] bg-transparent py-2.5 pl-7 pr-2 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-all duration-300 focus:border-[var(--google-blue)]"
            />
          </div>
        </div>

        {/* EMAIL INPUT */}
        <div>
          <label
            htmlFor="register-email"
            className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)]"
          >
            Email Address
          </label>

          <div className="group relative">
            <Mail
              size={14}
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-300 group-focus-within:text-[var(--google-blue)]"
            />

            <input
              id="register-email"
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFeedback();
              }}
              placeholder="Enter your email"
              autoComplete="email"
              required
              disabled={loading}
              className="w-full border-b border-[var(--border-light)] bg-transparent py-2.5 pl-7 pr-2 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-all duration-300 focus:border-[var(--google-blue)]"
            />
          </div>
        </div>

        {/* PASSWORD & CONFIRM PASSWORD */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* PASSWORD INPUT */}
          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)]"
            >
              Password
            </label>

            <div className="group relative">
              <Lock
                size={14}
                className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-300 group-focus-within:text-[var(--google-blue)]"
              />

              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFeedback();
                }}
                placeholder="Min 8 characters"
                autoComplete="new-password"
                minLength={PASSWORD_MIN_LENGTH}
                maxLength={128}
                required
                disabled={loading}
                className="w-full border-b border-[var(--border-light)] bg-transparent py-2.5 pl-7 pr-9 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-all duration-300 focus:border-[var(--google-blue)]"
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

          {/* CONFIRM PASSWORD INPUT */}
          <div>
            <label
              htmlFor="register-confirm-password"
              className="mb-1.5 block text-[9px] font-medium uppercase tracking-[0.2em] text-[var(--text-secondary)]"
            >
              Confirm Password
            </label>

            <div className="group relative">
              <KeyRound
                size={14}
                className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-300 group-focus-within:text-[var(--google-blue)]"
              />

              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFeedback();
                }}
                placeholder="Re-enter password"
                autoComplete="new-password"
                minLength={PASSWORD_MIN_LENGTH}
                maxLength={128}
                required
                disabled={loading}
                className="w-full border-b border-[var(--border-light)] bg-transparent py-2.5 pl-7 pr-9 text-sm text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-all duration-300 focus:border-[var(--google-blue)]"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                disabled={loading}
                aria-label={
                  showConfirmPassword ? "Hide confirm password" : "Show confirm password"
                }
                className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 text-[var(--text-muted)] transition-colors hover:text-[var(--text-main)] disabled:opacity-50"
              >
                {showConfirmPassword ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={loading}
          className="group relative mt-2 flex w-full items-center justify-between overflow-hidden rounded-sm bg-gradient-to-r from-[var(--google-blue)] to-[#1a73e8] px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white shadow-md shadow-[var(--google-blue)]/20 transition-all duration-300 hover:shadow-lg hover:shadow-[var(--google-blue)]/30 hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <span className="relative z-10 flex items-center gap-2">
            {loading && <LoaderCircle size={14} className="animate-spin" />}
            {loading ? "Creating Account..." : "Create Account"}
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

      {/* SWITCH TO LOGIN */}
      {onSwitchToLogin && (
        <div className="mt-5 flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
          <span>Already have an account?</span>
          <button
            type="button"
            onClick={onSwitchToLogin}
            disabled={loading}
            className="text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--google-blue)] hover:underline disabled:opacity-50"
          >
            Sign in
          </button>
        </div>
      )}
    </div>
  );
};

export default Register;
