import React, { useMemo } from "react";
import { easeInOut, motion } from "framer-motion";
import { useSelector } from "react-redux";
import GradientText from "../components/GradientText";

const getTimePeriod = (hour) => {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
};

const buildGreeting = (firstName) => {
  const hour = new Date().getHours();
  const period = getTimePeriod(hour);

  const timeTemplates = {
    morning: [
      (name) => (name ? `Good Morning, ${name}!` : "Good Morning!"),
      (name) => (name ? `Morning, ${name}!` : "Top of the morning!"),
      (name) => (name ? `Rise and shine, ${name}!` : "Ready to dive in?"),
      (name) => (name ? `Fresh start today, ${name}?` : "Fresh start today?"),
    ],
    afternoon: [
      (name) => (name ? `Good afternoon, ${name}!` : "Good afternoon!"),
      (name) =>
        name ? `Hey ${name}, what's on your mind?` : "What's on your mind?",
      (name) => (name ? `What's up, ${name}?` : "What's up?"),
      (name) =>
        name ? `How's your day going, ${name}?` : "How's your day going?",
    ],
    evening: [
      (name) => (name ? `Good evening, ${name}!` : "Good evening!"),
      (name) =>
        name
          ? `Hey ${name}, winding down or diving in?`
          : "Winding down or diving in?",
      (name) => (name ? `Welcome back, ${name}!` : "Welcome back!"),
      (name) =>
        name
          ? `What are we exploring tonight, ${name}?`
          : "What are we exploring tonight?",
    ],
    night: [
      (name) =>
        name
          ? `Burning the midnight oil, ${name}?`
          : "Burning the midnight oil?",
      (name) => (name ? `Late night session, ${name}?` : "Late night session?"),
      (name) => (name ? `Still going strong, ${name}!` : "Still going strong!"),
      (name) =>
        name
          ? `Hey ${name}, what can I help with?`
          : "Hey there, what can I help with?",
    ],
  };

  const anytimeTemplates = [
    (name) => (name ? `Hey ${name}!` : "Hey there!"),
    (name) => (name ? `Good to see you, ${name}!` : "Good to see you!"),
    (name) => (name ? `Hello, ${name}!` : "Hello!"),
    (name) => (name ? `Ready when you are, ${name}.` : "Ready when you are."),
  ];

  const pool = [...timeTemplates[period], ...anytimeTemplates];
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return pick(firstName);
};

const EmptyChat = ({ onSelectSuggestion }) => {
  const user = useSelector((state) => state.auth.user);

  const firstName = useMemo(() => {
    const fullName = user?.name || user?.fullName || "";
    return fullName.trim().split(/\s+/)[0] || "";
  }, [user?.name, user?.fullName]);

  const headingText = useMemo(() => buildGreeting(firstName), [firstName]);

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
            {headingText}
          </h1>
        </GradientText>

        <p className="max-w-lg text-xs font-normal leading-relaxed tracking-wide text-[var(--text-secondary)]">
          Upload documents, ask questions, and get intelligent answers, concise
          summaries, and clear explanations.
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
