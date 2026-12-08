import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster, toast } from "sonner";
import Auth from "./pages/Auth";
import Home from "./pages/Home";
import ThemeProvider from "./components/ThemeProvider";
import MobileProfile from "./pages/MobileProfile";
const App = () => {
  return (
    <>
      <ThemeProvider>
        <Toaster position="bottom-left" richColors />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/profile" element={<MobileProfile />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </>
  );
};

export default App;
