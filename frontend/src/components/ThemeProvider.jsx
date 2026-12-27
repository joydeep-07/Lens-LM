import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { MotionConfig } from "framer-motion";
import { setTheme } from "../redux/themeSlice";
import { fetchSettings } from "../redux/settingsSlice";

const resolveSystemTheme = () => {
  if (typeof window === "undefined" || !window.matchMedia) return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

const ThemeProvider = ({ children }) => {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.theme.mode);
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const userId = useSelector(
    (state) => state.auth.user?.id || state.auth.user?._id || null,
  );
  const settingsInitialized = useSelector(
    (state) => state.settings.initialized,
  );
  const settingsLoading = useSelector((state) => state.settings.loading);
  const general = useSelector((state) => state.settings.data.general);

  // Load persisted user settings once authenticated (and when switching accounts)
  useEffect(() => {
    if (isAuthenticated && userId && !settingsInitialized && !settingsLoading) {
      dispatch(fetchSettings());
    }
  }, [dispatch, isAuthenticated, userId, settingsInitialized, settingsLoading]);

  // Apply appearance preference ("light" | "dark" | "system") to existing theme slice
  useEffect(() => {
    const preference = general?.appearance || "dark";

    const applyResolved = (resolved) => {
      if (resolved !== theme) {
        dispatch(setTheme(resolved));
      }
      document.documentElement.setAttribute("data-theme", resolved);
      try {
        localStorage.setItem("theme", resolved);
      } catch {
        // Ignore storage errors
      }
    };

    if (preference === "system" && typeof window !== "undefined") {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      applyResolved(mq.matches ? "dark" : "light");

      const handleChange = (e) => applyResolved(e.matches ? "dark" : "light");
      mq.addEventListener("change", handleChange);
      return () => mq.removeEventListener("change", handleChange);
    }

    if (preference === "light" || preference === "dark") {
      applyResolved(preference);
    } else {
      applyResolved(resolveSystemTheme());
    }
  }, [general?.appearance, dispatch]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep DOM attribute synced if ThemeToggle switches mode directly
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("theme", theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Apply Font Size, Accent Color, and Animations globally in real time
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-font-size", general?.fontSize || "medium");
    root.setAttribute("data-accent", general?.accentColor || "default");
    root.setAttribute(
      "data-animations",
      general?.animations === false ? "off" : "on",
    );
    root.lang = general?.language || "en";
  }, [general?.fontSize, general?.accentColor, general?.animations, general?.language]);

  const animationsEnabled = general?.animations !== false;

  return (
    <MotionConfig reducedMotion={animationsEnabled ? "user" : "always"}>
      {children}
    </MotionConfig>
  );
};

export default ThemeProvider;
