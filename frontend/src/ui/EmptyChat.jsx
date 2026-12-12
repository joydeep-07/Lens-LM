import React, { useMemo } from "react";
import { easeInOut, motion } from "framer-motion";
import { useSelector } from "react-redux";
import GradientText from "../components/GradientText";
import { getHeroContent } from "../utils/greeting";

const EmptyChat = ({ onSelectSuggestion }) => {
  const user = useSelector((state) => state.auth.user);

  const firstName = useMemo(() => {
    const fullName = user?.name || user?.fullName || "";
    return fullName.trim().split(/\s+/)[0] || "";
  }, [user?.name, user?.fullName]);

  const { heading, subtext } = useMemo(
    () => getHeroContent(firstName),
    [firstName],
  );

  const suggestions = [
    {
      title: "Summarize",
      mobileTitle: "Summarize this Document",
      description: "Get a clear overview of the uploaded PDF",
    },
    {
      title: "Explain in simple terms",
      mobileTitle: "Simplify the complex terms",
      description: "Break down complex sections",
    },
    {
      title: "Find specific information",
      mobileTitle: "Find key details from source file",
      description: "Ask about any detail from the uploaded source",
    },
  ];

  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden px-3 py-10">
      {/* Greeting */}
      <div className="relative z-10">
        <GradientText
          colors={["#2563EB", "#06B6D4", "#10B981", "#5EEAD4"]}
          animationSpeed={8}
          variant="linear"
          glow={0}
        >
          <h1 className="mb-4 font-heading text-3xl sm:text-4xl md:text-5xl font-light tracking-tight text-[var(--text-main)]">
            {heading}
          </h1>
        </GradientText>

        <p className="max-w-lg text-xs font-normal leading-relaxed tracking-wide text-[var(--text-secondary)]">
          {subtext}
        </p>
      </div>

      {/* Suggestion Pills */}
      <div className="relative z-10 flex max-w-2xl flex-wrap items-center gap-2">
        {suggestions.map((item, idx) => (
          <motion.button
            key={idx}
            type="button"
            onClick={() => onSelectSuggestion?.(item.title)}
            layout
            transition={{ duration: 0.3, ease: easeInOut }}
            whileHover={{ scale: 1 }}
            whileTap={{ scale: 0.99 }}
            className="
              flex w-fit max-w-full shrink-0 items-center
              rounded-full
              border border-[var(--border-light)]/50
              bg-[var(--bg-secondary)]/50
              px-3.5 py-2 sm:px-4 sm:py-3
              text-left
              transition-colors duration-200
              hover:bg-[var(--bg-card)]/50
            "
          >
            <span className="text-xs font-semibold text-[var(--text-main)]">
              <span className="sm:hidden">{item.mobileTitle}</span>
              <span className="hidden sm:inline">{item.title}</span>
              <span className="hidden sm:inline ml-2 text-xs font-normal text-[var(--text-main)] opacity-50">
                {item.description}
              </span>
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};

export default EmptyChat;
