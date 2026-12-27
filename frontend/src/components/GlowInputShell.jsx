/**
 * Shared input container matching Hero.jsx's card surface, border radius,
 * background, border, and hover/focus states without the animated glow border.
 */
export default function GlowInputShell({
  as: Component = "div",
  children,
  className = "",
  surfaceClassName = "",
  isHighlighted = false,
  ...rest
}) {
  return (
    <div
      className={`group relative rounded-lg shadow-xl shadow-[var(--main)]/10 ${className}`}
    >
      {/* Card Surface */}
      <Component
        className={`relative z-10 rounded-lg border bg-[var(--bg-input)] transition-colors duration-300 ${
          isHighlighted
            ? "border-[var(--border-strong,var(--border-light))]"
            : "border-[var(--border-light)] group-focus-within:border-[var(--border-strong,var(--border-light))]"
        } ${surfaceClassName}`}
        {...rest}
      >
        {children}
      </Component>
    </div>
  );
}
