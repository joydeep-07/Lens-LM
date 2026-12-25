import { Globe } from "lucide-react";

const IndiaFlag = ({ className = "w-4 h-3" }) => (
  <svg
    viewBox="0 0 24 16"
    className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
    aria-hidden="true"
  >
    <rect width="24" height="16" fill="#FFFFFF" />
    <rect width="24" height="5.34" y="0" fill="#FF9933" />
    <rect width="24" height="5.34" y="10.66" fill="#138808" />
    <circle
      cx="12"
      cy="8"
      r="2"
      fill="none"
      stroke="#000080"
      strokeWidth="0.65"
    />
    <circle cx="12" cy="8" r="0.45" fill="#000080" />
  </svg>
);

const UKFlag = ({ className = "w-4 h-3" }) => (
  <svg
    viewBox="0 0 24 16"
    className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
    aria-hidden="true"
  >
    <rect width="24" height="16" fill="#012169" />
    <path d="M0 0L24 16M24 0L0 16" stroke="#FFFFFF" strokeWidth="3.2" />
    <path d="M0 0L24 16M24 0L0 16" stroke="#C8102E" strokeWidth="1.6" />
    <path d="M12 0V16M0 8H24" stroke="#FFFFFF" strokeWidth="5.2" />
    <path d="M12 0V16M0 8H24" stroke="#C8102E" strokeWidth="3" />
  </svg>
);

const USFlag = ({ className = "w-4 h-3" }) => (
  <svg
    viewBox="0 0 24 16"
    className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
    aria-hidden="true"
  >
    <rect width="24" height="16" fill="#B22234" />
    <path
      d="M0 2.46H24M0 4.92H24M0 7.38H24M0 9.85H24M0 12.31H24M0 14.77H24"
      stroke="#FFFFFF"
      strokeWidth="1.23"
    />
    <rect width="10.2" height="8.6" fill="#3C3B6E" />
    <g fill="#FFFFFF">
      <circle cx="2" cy="2" r="0.55" />
      <circle cx="4.2" cy="2" r="0.55" />
      <circle cx="6.4" cy="2" r="0.55" />
      <circle cx="8.6" cy="2" r="0.55" />
      <circle cx="3.1" cy="3.6" r="0.55" />
      <circle cx="5.3" cy="3.6" r="0.55" />
      <circle cx="7.5" cy="3.6" r="0.55" />
      <circle cx="2" cy="5.2" r="0.55" />
      <circle cx="4.2" cy="5.2" r="0.55" />
      <circle cx="6.4" cy="5.2" r="0.55" />
      <circle cx="8.6" cy="5.2" r="0.55" />
      <circle cx="3.1" cy="6.8" r="0.55" />
      <circle cx="5.3" cy="6.8" r="0.55" />
      <circle cx="7.5" cy="6.8" r="0.55" />
    </g>
  </svg>
);

const AustraliaFlag = ({ className = "w-4 h-3" }) => (
  <svg
    viewBox="0 0 24 16"
    className={`inline-block shrink-0 rounded-[2px] ring-1 ring-white/15 ${className}`}
    aria-hidden="true"
  >
    <rect width="24" height="16" fill="#012169" />
    {/* Union Jack canton */}
    <path d="M0 0L12 8M12 0L0 8" stroke="#FFFFFF" strokeWidth="1.8" />
    <path d="M0 0L12 8M12 0L0 8" stroke="#C8102E" strokeWidth="0.9" />
    <path d="M6 0V8M0 4H12" stroke="#FFFFFF" strokeWidth="2.8" />
    <path d="M6 0V8M0 4H12" stroke="#C8102E" strokeWidth="1.5" />
    {/* Commonwealth star + Southern Cross */}
    <g fill="#FFFFFF">
      <circle cx="6" cy="12" r="1.4" />
      <circle cx="18" cy="3.5" r="0.7" />
      <circle cx="21" cy="6.6" r="0.65" />
      <circle cx="16" cy="7.4" r="0.65" />
      <circle cx="18.3" cy="12.4" r="0.75" />
      <circle cx="19.6" cy="9.2" r="0.45" />
    </g>
  </svg>
);

const CountryFlag = ({ code, className = "w-3.5 h-2.5", label }) => {
  const normalized = String(code || "").toUpperCase();

  if (normalized === "IN") {
    return <IndiaFlag className={className} aria-label={label || "India"} />;
  }

  if (normalized === "GB" || normalized === "UK") {
    return (
      <UKFlag className={className} aria-label={label || "United Kingdom"} />
    );
  }

  if (normalized === "US") {
    return (
      <USFlag className={className} aria-label={label || "United States"} />
    );
  }

  if (normalized === "AU") {
    return (
      <AustraliaFlag className={className} aria-label={label || "Australia"} />
    );
  }

  return <Globe size={12} className="shrink-0 opacity-70" aria-hidden="true" />;
};

export default CountryFlag;
