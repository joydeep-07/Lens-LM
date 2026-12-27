import { motion } from "framer-motion";

const ToggleSwitch = ({ checked, onChange }) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-pressed={checked}
      onClick={() => onChange(!checked)}
      className={`mt-0.5 flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 active:scale-95 ${
        checked
          ? "bg-[var(--chat-accent)]"
          : "border border-[var(--border-subtle)] bg-[var(--bg-hover)]"
      }`}
    >
      <motion.div
        className="h-4 w-4 rounded-full bg-white shadow-sm"
        animate={{ x: checked ? 16 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      />
    </button>
  );
};

export default ToggleSwitch;
