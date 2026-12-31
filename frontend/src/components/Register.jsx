import { useMemo, useState } from "react";
import {
  Mail,
  Eye,
  EyeOff,
  Check,
  CheckCircle2,
  LoaderCircle,
  User,
} from "lucide-react";
import { useDispatch } from "react-redux";

import api from "../api/axios";
import endpoints from "../api/endpoints";
import { loginSuccess } from "../redux/authSlice";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_MIN_LENGTH = 8;

const GoogleDots = () => (
  <span className="inline-flex items-center gap-1" aria-hidden="true">
    <span className="h-2 w-2 rounded-full bg-[var(--google-blue)]" />
    <span className="h-2 w-2 rounded-full bg-[var(--google-red)]" />
    <span className="h-2 w-2 rounded-full bg-[var(--google-yellow)]" />
    <span className="h-2 w-2 rounded-full bg-[var(--google-green)]" />
  </span>
);

const getPasswordStrength = (password) => {
  if (!password) {
    return {
      score: 0,
      label: "",
      color: "var(--border-light)",
      textClass: "text-[var(--text-muted)]",
    };
  }

  let score = 0;
  const hasMinLength = password.length >= PASSWORD_MIN_LENGTH;
  const hasLongLength = password.length >= 12;
  const hasMixedOrNumber =
    /[a-z]/.test(password) && (/[A-Z]/.test(password) || /\d/.test(password));
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (hasMinLength) score += 1;
  if (hasLongLength) score += 1;
  if (hasMixedOrNumber) score += 1;
  if (hasSymbol) score += 1;

  if (score <= 1) {
    return {
      score: 1,
      label: "Weak password · Use 8+ characters with numbers or symbols",
      color: "var(--google-red)",
      textClass: "text-[var(--google-red)]",
    };
  }

  if (score === 2) {
    return {
      score: 2,
      label: "Fair password · Add uppercase letters or a symbol",
      color: "var(--google-yellow)",
      textClass: "text-[var(--google-yellow)]",
    };
  }

  if (score === 3) {
    return {
      score: 3,
      label: "Strong password · Add a symbol for extra strength",
      color: "var(--google-green)",
      textClass: "text-[var(--google-green)]",
    };
  }

  return {
    score: 4,
    label: "Strong password · 12+ characters with symbol",
    color: "var(--google-green)",
    textClass: "text-[var(--google-green)]",
  };
};

const Register = ({
  onSuccess,
  onSwitchToLogin,
  onLoadingChange,
  onFieldChange,
  onSocialAction,
  className = "",
}) => {
  const dispatch = useDispatch();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const passwordStrength = useMemo(
    () => getPasswordStrength(password),
    [password],
  );
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  const updateLoading = (nextLoading) => {
    setLoading(nextLoading);
    onLoadingChange?.(nextLoading);
  };

  const clearFeedback = () => {
    if (error) setError("");
    if (message) setMessage("");
    onFieldChange?.();
  };

  const handleGoogleClick = () => {
    if (loading) return;
    if (onSocialAction) {
      onSocialAction(
        "Google sign-up is coming soon. Please register with email.",
      );
    } else {
      setMessage("Google sign-up is coming soon. Please register with email.");
    }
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

    if (!agreedToTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy.");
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
      {/* GOOGLE SIGN UP */}

      <form onSubmit={handleSubmit} className="space-y-3" noValidate>
        {/* FULL NAME INPUT */}

        <div>
          <label
            htmlFor="register-email"
            className="mb-1 block text-[12px] font-semibold text-[var(--text-main)]"
          >
            Full name
          </label>

          <div className="group relative">
            <User
              size={15}
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-200 group-focus-within:text-[var(--accent-primary)]"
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
              placeholder="Enter your name"
              autoComplete="name"
              maxLength={100}
              required
              disabled={loading}
              className="h-10 w-full rounded-none border-0 border-b border-[var(--border-light)] bg-transparent pl-7 pr-8 text-[13px] text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-colors duration-200 focus:border-[var(--accent-primary)] disabled:opacity-60"
            />
          </div>
        </div>

        {/* EMAIL INPUT */}
        <div>
          <label
            htmlFor="register-email"
            className="mb-1 block text-[12px] font-semibold text-[var(--text-main)]"
          >
            Email address
          </label>

          <div className="group relative">
            <Mail
              size={15}
              className="pointer-events-none absolute left-0 top-1/2 -translate-y-1/2 text-[var(--text-muted)] transition-colors duration-200 group-focus-within:text-[var(--accent-primary)]"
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
              className="h-10 w-full rounded-none border-0 border-b border-[var(--border-light)] bg-transparent pl-7 pr-2 text-[13px] text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-colors duration-200 focus:border-[var(--accent-primary)] disabled:opacity-60"
            />
          </div>
        </div>

        {/* PASSWORD & CONFIRM PASSWORD */}
        <div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* PASSWORD INPUT */}
            <div>
              <label
                htmlFor="register-password"
                className="mb-1 block text-[12px] font-semibold text-[var(--text-main)]"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="register-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearFeedback();
                  }}
                  placeholder="Create a password"
                  autoComplete="new-password"
                  minLength={PASSWORD_MIN_LENGTH}
                  maxLength={128}
                  required
                  disabled={loading}
                  className="h-10 w-full rounded-none border-0 border-b border-[var(--border-light)] bg-transparent pl-0 pr-8 text-[13px] text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-colors duration-200 focus:border-[var(--accent-primary)] disabled:opacity-60"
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

            {/* CONFIRM PASSWORD INPUT */}
            <div>
              <label
                htmlFor="register-confirm-password"
                className="mb-1 block text-[12px] font-semibold text-[var(--text-main)]"
              >
                Confirm password
              </label>

              <div className="relative">
                <input
                  id="register-confirm-password"
                  name="confirmPassword"
                  type={showPassword ? "text" : "password"}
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
                  className="h-10 w-full rounded-none border-0 border-b border-[var(--border-light)] bg-transparent pl-0 pr-7 text-[13px] text-[var(--text-main)] outline-none placeholder:text-[var(--text-muted)] transition-colors duration-200 focus:border-[var(--accent-primary)] disabled:opacity-60"
                />

                {passwordsMatch && (
                  <CheckCircle2
                    size={16}
                    aria-label="Passwords match"
                    className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-[var(--google-green)]"
                  />
                )}
              </div>
            </div>
          </div>

          {/* 4-SEGMENT STRENGTH BAR */}
          <div className=" py-3 grid grid-cols-4 gap-1.5" aria-hidden="true">
            {[1, 2, 3, 4].map((segment) => {
              const isFilled = passwordStrength.score >= segment;
              return (
                <span
                  key={segment}
                  className="h-[2px] rounded-full transition-colors duration-200"
                  style={{
                    backgroundColor: isFilled
                      ? passwordStrength.color
                      : "var(--border-light)",
                  }}
                />
              );
            })}
          </div>

          {(password.length > 0 || passwordsMatch || passwordsMismatch) && (
            <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5 text-[11px]">
              {password.length > 0 ? (
                <span className={`font-medium ${passwordStrength.textClass}`}>
                  {passwordStrength.label}
                </span>
              ) : (
                <span />
              )}

              {passwordsMatch && (
                <span className="text-[var(--text-secondary)]">
                  Passwords match
                </span>
              )}
              {passwordsMismatch && (
                <span className="text-[var(--google-red)]">
                  Passwords do not match
                </span>
              )}
            </div>
          )}
        </div>

        {/* TERMS CHECKBOX */}
        <label className="flex cursor-pointer items-center pb-4 gap-2 select-none">
          <input
            type="checkbox"
            checked={agreedToTerms}
            onChange={(e) => {
              setAgreedToTerms(e.target.checked);
              clearFeedback();
            }}
            disabled={loading}
            className="sr-only"
          />
          <span
            aria-hidden="true"
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors duration-200 ${
              agreedToTerms
                ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--main)]"
                : "border-[var(--border-light)] bg-[var(--bg-input)] text-transparent"
            }`}
          >
            <Check size={11} strokeWidth={3} />
          </span>
          <span className="text-[11px] leading-snug text-[var(--text-secondary)]">
            I agree to the{" "}
            <a
              href="#terms"
              onClick={(e) => e.stopPropagation()}
              className="text-[var(--text-main)] underline underline-offset-2 hover:text-[var(--accent-primary)]"
            >
              Terms of Service
            </a>{" "}
            and{" "}
            <a
              href="#privacy"
              onClick={(e) => e.stopPropagation()}
              className="text-[var(--text-main)] underline underline-offset-2 hover:text-[var(--accent-primary)]"
            >
              Privacy Policy
            </a>
            .
          </span>
        </label>

        {/* SUBMIT BUTTON */}
        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 text-[13px] font-semibold text-[var(--main)] transition-all duration-200 hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <LoaderCircle size={15} className="animate-spin" />}
          <span>{loading ? "Creating Account..." : "Create Account"}</span>
        </button>
      </form>

      {/* SUCCESS MESSAGE */}
      {message && (
        <p
          role="status"
          aria-live="polite"
          className="mt-3 text-xs leading-relaxed text-[var(--google-green)]"
        >
          {message}
        </p>
      )}

      {/* ERROR MESSAGE */}
      {error && (
        <p
          role="alert"
          aria-live="assertive"
          className="mt-3 text-xs leading-relaxed text-[var(--google-red)]"
        >
          {error}
        </p>
      )}

      {/* SWITCH TO LOGIN */}
      {onSwitchToLogin && (
        <p className="mt-3 mb-0 text-center text-[12px] text-[var(--text-secondary)]">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            disabled={loading}
            className="font-semibold text-[var(--text-main)] underline underline-offset-2 transition-colors hover:text-[var(--accent-primary)] disabled:opacity-50"
          >
            Sign in
          </button>
        </p>
      )}
    </div>
  );
};

export default Register;
