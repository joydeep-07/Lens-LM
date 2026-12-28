import { useMemo } from "react";
import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { getSourceHeroContent } from "../utils/greeting";

const EmptySource = () => {
  const user = useSelector((state) => state.auth.user);

  const firstName = useMemo(() => {
    const fullName = user?.name || user?.fullName || "";
    return fullName.trim().split(/\s+/)[0] || "";
  }, [user?.name, user?.fullName]);

  const { heading, subtext } = useMemo(
    () => getSourceHeroContent(firstName),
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
      <h2 className="font-heading max-w-lg text-[32px] font-light tracking-tight text-[var(--text-primary)] sm:text-[40px] md:text-[44px]">
        {heading}
      </h2>
      <p className="mt-2.5 max-w-md text-[12px] font-medium leading-relaxed text-[var(--text-muted)]/70">
        {subtext}
      </p>
    </motion.div>
  );
};

export default EmptySource;
