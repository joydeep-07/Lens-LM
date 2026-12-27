import { useMemo } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { getHeroContent } from "../utils/greeting";

/**
 * Centered hero greeting shown when no messages exist in the active chat,
 * mirroring PaulHere's EmptyHeroState while preserving Lens LM's identity
 * and personalized greetings.
 */
const EmptyChat = () => {
  const user = useSelector((state) => state.auth.user);

  const firstName = useMemo(() => {
    const fullName = user?.name || user?.fullName || "";
    return fullName.trim().split(/\s+/)[0] || "";
  }, [user?.name, user?.fullName]);

  const { heading, subtext } = useMemo(
    () => getHeroContent(firstName),
    [firstName],
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
      className="flex flex-1 flex-col items-center justify-center px-5 py-8 text-center select-none"
    >
      <img
        src="/logo.svg"
        alt="Lens LM"
        className="mb-6 h-14 w-14 object-contain"
      />
      <h1 className="font-heading max-w-lg text-[32px] font-light tracking-tight text-[var(--text-primary)] sm:text-[40px] md:text-[44px]">
        {heading}
      </h1>
      <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-[var(--text-muted)] sm:text-[14.5px]">
        {subtext}
      </p>
    </motion.div>
  );
};

export default EmptyChat;
