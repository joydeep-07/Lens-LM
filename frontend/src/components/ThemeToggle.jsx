// src/components/ThemeToggle.jsx
import { Sun, Moon } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { toggleTheme } from "../redux/themeSlice";
import { applyLocalSetting, saveSettingsPatch } from "../redux/settingsSlice";
import { motion } from "framer-motion";

const ThemeToggle = ({
  showName = true,
  hideNameOnLaptop = true,
  desktopExpanded = false,
  className = "",
}) => {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.theme.mode);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);

  const labelText = theme === "dark" ? "Light Mode" : "Dark Mode";

  const handleToggle = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    dispatch(toggleTheme());
    if (isAuthenticated) {
      dispatch(saveSettingsPatch({ general: { appearance: nextTheme } }));
    } else {
      dispatch(
        applyLocalSetting({
          section: "general",
          key: "appearance",
          value: nextTheme,
        }),
      );
    }
  };

  const isSidebarItem = showName && (hideNameOnLaptop || desktopExpanded);
  const labelVisibilityClass = desktopExpanded
    ? "whitespace-nowrap"
    : hideNameOnLaptop
      ? "whitespace-nowrap md:hidden"
      : "hidden lg:inline";

  return (
    <div
      className={`shrink-0 ${
        isSidebarItem ? "w-full" : "w-fit"
      } ${className}`}
    >
      <button
        type="button"
        onClick={handleToggle}
        title={labelText}
        aria-label={labelText}
        className={`rounded-sm md:rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card)]/50 hover:text-[var(--text-main)] transition-colors flex items-center cursor-pointer overflow-hidden ${
          isSidebarItem
            ? "w-full justify-start p-2 gap-2 md:p-0 md:h-9 md:gap-1.5 md:pr-2.5"
            : "w-fit justify-center p-2 gap-2"
        }`}
      >
        <motion.div
          key={theme}
          initial={{ rotate: -90, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
          className={`shrink-0 flex items-center justify-center ${
            isSidebarItem ? "md:h-9 md:w-10" : ""
          }`}
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </motion.div>

        {showName && (
          <span className={`text-sm font-medium ${labelVisibilityClass}`}>
            {labelText}
          </span>
        )}
      </button>
    </div>
  );
};

export default ThemeToggle;
