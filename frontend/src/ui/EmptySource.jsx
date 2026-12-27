import { motion } from "framer-motion";
import Logo from "../components/Logo";

const SUPPORTED_TYPES = ["PDF", "DOCX", "TXT", "MD", "Code", "Images"];

/**
 * Centered empty state for the RHS Sources panel featuring Lens LM's animated
 * floating Logo component and paired Marcellus / Plus Jakarta Sans typography.
 */
const EmptySource = () => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex h-full flex-col items-center justify-center px-6 py-8 text-center select-none"
    >
      <div className="mb-6 flex items-center justify-center">
        <Logo />
      </div>

      <h2 className="font-heading max-w-xs text-[24px] font-light tracking-tight text-[var(--text-primary)] sm:text-[26px]">
        Add your sources
      </h2>

      <p className="mt-2 max-w-[270px] text-[13.5px] leading-relaxed text-[var(--text-muted)]">
        Upload documents, notes, or code files to ground answers in your own
        context.
      </p>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5">
        {SUPPORTED_TYPES.map((type) => (
          <span
            key={type}
            className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)]/60 px-2.5 py-1 text-[10.5px] font-medium tracking-wide text-[var(--text-muted)] backdrop-blur-sm"
          >
            {type}
          </span>
        ))}
      </div>
    </motion.div>
  );
};

export default EmptySource;
