import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "sonner";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import ThemeProvider from "./components/ThemeProvider";
import MobileProfile from "./pages/MobileProfile";
import Documentation from "./pages/Documentation";

const MOBILE_QUERY = "(max-width: 767px)";

const App = () => {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(MOBILE_QUERY).matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia(MOBILE_QUERY);
    const updatePosition = () => setIsMobile(mediaQuery.matches);

    updatePosition();
    mediaQuery.addEventListener("change", updatePosition);
    return () => mediaQuery.removeEventListener("change", updatePosition);
  }, []);

  return (
    <ThemeProvider>
      <Toaster position={isMobile ? "top-center" : "bottom-left"} richColors />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/docs" element={<Documentation />} />
          <Route path="/docs/:section" element={<Documentation />} />
          <Route path="/docs/:section/:topic" element={<Documentation />} />
          <Route path="/profile" element={<MobileProfile />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
