import { useState } from "react";
import { AlertTriangle, LoaderCircle, RotateCcw } from "lucide-react";
import PopupModal from "../../components/PopupModal";
import SettingsDropdown from "./SettingsDropdown";

export const SettingsSectionLayout = ({
  title,
  description,
  saving = false,
  onReset,
  resetLabel = "Reset",
  children,
}) => {
  return (
    <div className="flex w-full flex-col gap-7 p-5 pb-10 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)]/70 pb-5">
        <div className="min-w-0 flex-1">
          <h2 className="font-heading text-xl font-light tracking-tight text-[var(--text-primary)] sm:text-[22px]">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
              {description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {saving && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--chat-accent-soft)] px-2.5 py-1 text-[11px] font-medium text-[var(--chat-accent)]">
              <LoaderCircle size={12} className="animate-spin" />
              Saving
            </span>
          )}
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3.5 py-1.5 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw size={12} />
              {resetLabel}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-8">{children}</div>
    </div>
  );
};

export const SettingsGroup = ({ title, description, children }) => (
  <section className="flex flex-col gap-1">
    {(title || description) && (
      <div className="mb-2">
        {title && (
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            {title}
          </h3>
        )}
        {description && (
          <p className="mt-0.5 text-[11.5px] leading-relaxed text-[var(--text-muted)]/85">
            {description}
          </p>
        )}
      </div>
    )}
    <div className="flex flex-col divide-y divide-[var(--border-subtle)]/55">
      {children}
    </div>
  </section>
);

export const SettingsRow = ({
  title,
  description,
  control,
  stackOnMobile = false,
  badge = null,
}) => (
  <div
    className={`flex gap-3.5 py-4 text-[13px] first:pt-2 last:pb-2 ${
      stackOnMobile
        ? "flex-col sm:flex-row sm:items-center sm:justify-between sm:gap-6"
        : "items-center justify-between gap-5"
    }`}
  >
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium leading-snug text-[var(--text-primary)]">
          {title}
        </span>
        {badge}
      </div>
      {description && (
        <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-[var(--text-muted)]">
          {description}
        </p>
      )}
    </div>
    <div
      className={`shrink-0 ${
        stackOnMobile ? "flex w-full justify-start sm:w-auto sm:justify-end" : ""
      }`}
    >
      {control}
    </div>
  </div>
);

/**
 * Custom dropdown control (replaces all native HTML <select> elements).
 */
export const SettingsSelect = ({
  value,
  onChange,
  options,
  placeholder,
  label,
  ariaLabel,
  disabled = false,
  className = "",
}) => (
  <SettingsDropdown
    value={value}
    onChange={onChange}
    options={options}
    placeholder={placeholder}
    label={label}
    ariaLabel={ariaLabel}
    disabled={disabled}
    className={className}
  />
);

export const SettingsSlider = ({
  value,
  min = 0,
  max = 1.2,
  step = 0.1,
  onChange,
  formatValue = (v) => String(v),
  ariaLabel,
  disabled = false,
}) => (
  <div className="flex w-full min-w-[160px] items-center gap-3 sm:w-56">
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      aria-label={ariaLabel}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-[var(--border-subtle)] accent-[var(--chat-accent)] disabled:cursor-not-allowed disabled:opacity-50"
    />
    <span className="min-w-[2.75rem] rounded-full border border-[var(--border-subtle)] bg-[var(--bg-secondary)]/60 px-2 py-0.5 text-center text-[11px] font-semibold tabular-nums text-[var(--text-primary)]">
      {formatValue(value)}
    </span>
  </div>
);

export const SettingsNote = ({ children }) => (
  <div className="rounded-xl bg-[var(--bg-secondary)]/45 px-4 py-3 text-[11.5px] leading-relaxed text-[var(--text-muted)]">
    {children}
  </div>
);

export const ConfirmActionDialog = ({
  isOpen,
  title,
  description,
  confirmLabel = "Confirm",
  confirmPhrase = "",
  requirePassword = false,
  danger = true,
  loading = false,
  error = "",
  onCancel,
  onConfirm,
}) => {
  const [phraseInput, setPhraseInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");

  const resetInputs = () => {
    setPhraseInput("");
    setPasswordInput("");
  };

  const handleCancel = () => {
    resetInputs();
    onCancel?.();
  };

  const phraseOk = !confirmPhrase || phraseInput.trim() === confirmPhrase;
  const passwordOk = !requirePassword || passwordInput.length > 0;
  const canConfirm = phraseOk && passwordOk && !loading;

  return (
    <PopupModal
      title={title}
      ariaLabel={title}
      size="dialog"
      isOpen={Boolean(isOpen)}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !loading) handleCancel();
      }}
    >
      <div
        style={{ boxShadow: "var(--shadow-popover)" }}
        className="flex max-h-[calc(100dvh-2rem)] w-full flex-col overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-popover)] px-5 py-6 backdrop-blur-xl"
      >
        <div className="flex flex-col items-center text-center">
          <div
            className={`flex items-center justify-center rounded-full border p-3.5 ${
              danger
                ? "border-[var(--google-red)]/25 bg-[var(--google-red)]/10 text-[var(--google-red)]"
                : "border-[var(--border-strong)]/40 bg-[var(--chat-accent-soft)] text-[var(--chat-accent)]"
            }`}
          >
            <AlertTriangle size={20} strokeWidth={1.9} />
          </div>

          <h2 className="font-heading mt-4 text-lg font-light tracking-tight text-[var(--text-primary)]">
            {title}
          </h2>

          <p className="mt-2 max-w-sm text-xs leading-relaxed text-[var(--text-muted)]">
            {description}
          </p>
        </div>

        {(requirePassword || confirmPhrase) && (
          <div className="mt-4 space-y-3 text-left">
            {requirePassword && (
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  Current password
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                />
              </div>
            )}

            {confirmPhrase && (
              <div>
                <label className="mb-1 block text-[11px] font-medium text-[var(--text-secondary)]">
                  Type{" "}
                  <span className="font-mono font-semibold text-[var(--google-red)]">
                    {confirmPhrase}
                  </span>{" "}
                  to confirm
                </label>
                <input
                  type="text"
                  value={phraseInput}
                  onChange={(e) => setPhraseInput(e.target.value)}
                  placeholder={confirmPhrase}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--border-strong)]"
                />
              </div>
            )}
          </div>
        )}

        {error && (
          <p className="mt-3 rounded-lg border border-[var(--google-red)]/25 bg-[var(--google-red)]/10 px-3 py-2 text-center text-[11px] text-[var(--google-red)]">
            {error}
          </p>
        )}

        <div className="mt-6 flex w-full items-center justify-center gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={handleCancel}
            className="h-10 flex-1 cursor-pointer rounded-full border border-[var(--border-subtle)] bg-[var(--bg-main)] text-xs font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-hover)] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={!canConfirm}
            onClick={() => {
              const payload = {
                password: passwordInput,
                confirmation: phraseInput.trim(),
              };
              onConfirm?.(payload);
            }}
            className={`inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full text-xs font-medium text-white shadow-sm transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45 ${
              danger ? "bg-[var(--google-red)]" : "bg-[var(--chat-accent)]"
            }`}
          >
            {loading && <LoaderCircle size={14} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </PopupModal>
  );
};
