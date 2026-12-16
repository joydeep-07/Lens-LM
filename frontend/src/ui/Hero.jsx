import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ChevronDown, Mic, Plus, ArrowUp } from "lucide-react";
import Navbar from "../layouts/Navbar";
import Footer from "../layouts/Footer";
import { DottedGlowBackground } from "../components/DottedGlowBackground";
import PopupModal from "../components/PopupModal";
import BottomDrawer from "../components/BottomDrawer";
import AuthCard from "../ui/AuthCard";
import { toast } from "sonner";

const MOBILE_QUERY = "(max-width: 767px)";

const Hero = () => {
  const glowBoxRef = useRef(null);
  const topLeftWallGlowRef = useRef(null);
  const [prompt, setPrompt] = useState("");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [socialMessage, setSocialMessage] = useState("");
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia(MOBILE_QUERY).matches
      : false,
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mediaQuery = window.matchMedia(MOBILE_QUERY);
    const updateViewport = () => setIsMobile(mediaQuery.matches);

    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);
    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Subtle ambient breathing effect only on prompt glow
      gsap.to(".ambient-glow", {
        opacity: 0.62,
        scale: 1.02,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (topLeftWallGlowRef.current && !prefersReducedMotion) {
        gsap.fromTo(
          topLeftWallGlowRef.current,
          {
            opacity: 0.5,
            scale: 1,
            transformOrigin: "0% 0%",
          },
          {
            opacity: 0.72,
            scale: 1.03,
            duration: 5,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
          },
        );
      }
    });

    return () => ctx.revert();
  }, []);

  const handleAuthModeChange = (mode) => {
    if (authLoading || authMode === mode) return;
    setSocialMessage("");
    setAuthMode(mode);
  };

  const handleSendMessage = () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) return;
    setIsAuthOpen(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const renderAuthCard = () => (
    <AuthCard
      authMode={authMode}
      onModeChange={handleAuthModeChange}
      loading={authLoading}
      onLoadingChange={setAuthLoading}
      socialMessage={socialMessage}
      onSocialMessageChange={setSocialMessage}
    />
  );

  // Wide, feathered conic arc so the glow stays long and full across the center span
 const lCornerSweepGradient = `
  conic-gradient(
    from var(--glow-angle, 0deg) at 50% 50%,
    transparent 0deg,
    rgba(66, 133, 244, 0.12) 140deg,
    rgba(66, 133, 244, 0.65) 165deg,
    var(--google-blue) 180deg,
    var(--google-red) 215deg,
    var(--google-yellow) 255deg,
    var(--google-green) 295deg,
    rgba(52, 168, 83, 0.65) 315deg,
    rgba(66, 133, 244, 0.12) 340deg,
    transparent 360deg
  )
`;

  // Top-left wall glow: left wall 70% from top, full top wall reach on mobile with soft fade
  const topLeftWallGlowStyle = {
    background: `
      radial-gradient(
        ellipse 120% 38% at 50% 0%,
        color-mix(in srgb, var(--accent-gradient) 60%, transparent) 0%,
        transparent 100%
      ),
      radial-gradient(
        ellipse 42% 92% at 0% 35%,
        color-mix(in srgb, var(--accent-gradient) 56%, transparent) 0%,
        transparent 100%
      ),
      radial-gradient(
        circle at 0% 0%,
        color-mix(in srgb, var(--accent-gradient) 66%, transparent) 0%,
        transparent 58%
      )
    `,
    filter: "blur(52px)",
    willChange: "transform, opacity",
    WebkitMaskImage:
      "radial-gradient(125% 110% at 0% 0%, #000 36%, transparent 90%)",
    maskImage:
      "radial-gradient(125% 110% at 0% 0%, #000 36%, transparent 90%)",
  };

  return (
    <section className="relative min-h-dvh flex flex-col justify-between px-4 sm:px-6 md:px-12 py-4 overflow-x-hidden bg-[var(--bg-main)] text-[var(--text-main)]">
      {/* Background Decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Top-Left Wall Glow (Full top wall on mobile, Left wall: 70% from top) */}
        <div
          ref={topLeftWallGlowRef}
          aria-hidden="true"
          className="absolute top-0 left-0 w-full md:w-[96%] h-[70%] opacity-60"
          style={topLeftWallGlowStyle}
        />

        <div className="absolute w-[320px] sm:w-[500px] h-[320px] sm:h-[500px] rounded-full bg-[var(--accent-primary)] opacity-[0.04] blur-[140px] -top-40 left-1/2 -translate-x-1/2" />

        <DottedGlowBackground
          className="pointer-events-none"
          opacity={0.099}
          gap={16}
          radius={1.6}
          color="rgba(32, 33, 36, 0.35)"
          darkColor="rgba(255, 255, 255, 0.35)"
          glowColor="rgba(66, 133, 244, 0.85)"
          darkGlowColor="rgba(178, 217, 89, 0.85)"
          backgroundOpacity={0}
          speedMin={0.4}
          speedMax={1.3}
          speedScale={1}
        />
      </div>

      <Navbar />

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center pb-44 md:pb-8">
        {/* Welcome Text */}
        <div className="flex flex-col items-center text-center mb-6 md:mb-10 px-2">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border-light)]/10 bg-[var(--bg-secondary)]/20 text-[11px] sm:text-xs mb-5 md:mb-7 backdrop-blur-md">
            <div className="h-2.5 w-2.5 bg-[var(--google-green)] animate-pulse rounded-full" />
            <span className="text-[var(--text-secondary)]">
              Your intelligent document companion
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl md:text-7xl font-extralight font-heading tracking-tight text-[var(--text-main)] leading-[1.15]">
            Think deeper, &amp;
            <br />
            <span className="text-[var(--text-secondary)]">
              Discover that matters.
            </span>
          </h1>

          <p className="mt-4 md:mt-5 text-xs sm:text-sm md:text-base text-[var(--text-secondary)] max-w-md leading-relaxed">
            Your documents have answers. Ask questions, explore ideas, and
            uncover insights with Lens LM.
          </p>
        </div>

        {/* Prompt Box: Fixed to bottom on mobile, centered flow on desktop */}
        <div className="fixed bottom-0 left-0 right-0 z-30 px-4 pb-3 pt-6 bg-gradient-to-t from-[var(--bg-main)] via-[var(--bg-main)]/95 to-transparent md:static md:z-auto md:p-0 md:bg-none w-full max-w-2xl mx-auto">
          <div
            ref={glowBoxRef}
            className="group relative rounded-2xl md:rounded-3xl shadow-xl shadow-[var(--main)]/10"
          >
            {/* Narrowed Ambient Diffused Glow */}
            <div
              aria-hidden="true"
              className="ambient-glow glow-sweep-layer pointer-events-none absolute -inset-1.5 md:-inset-2.5 rounded-[1.15rem] md:rounded-[1.65rem] blur-xl opacity-35"
              style={{
                background: lCornerSweepGradient,
              }}
            />

            {/* Primary Moving Light */}
            <div
              aria-hidden="true"
              className="glow-sweep-layer pointer-events-none absolute -inset-[1.5px] rounded-2xl md:rounded-3xl opacity-80 blur-[4px] transition-opacity duration-700 group-hover:opacity-100 group-focus-within:opacity-100"
              style={{
                background: lCornerSweepGradient,
              }}
            />

            {/* Fine Illuminated Border */}
            <div
              aria-hidden="true"
              className="glow-sweep-layer pointer-events-none absolute -inset-px rounded-2xl md:rounded-3xl opacity-65"
              style={{
                background: lCornerSweepGradient,
                padding: "1px",
                maskImage:
                  "linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)",
                maskComposite: "exclude",
                WebkitMaskComposite: "xor",
              }}
            />

            {/* Card Surface */}
            <div className="relative z-10 rounded-2xl md:rounded-3xl border border-[var(--border-light)] bg-[var(--bg-secondary)] transition-colors duration-300">
              <textarea
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your documents..."
                className="w-full resize-none bg-transparent outline-none px-4 md:px-6 pt-4 md:pt-6 pb-2 md:pb-3 text-sm md:text-base text-[var(--text-main)] placeholder:text-[var(--text-muted)] md:min-h-[96px]"
              />

              {/* Actions */}
              <div className="flex items-center justify-between px-3 md:px-4 pb-3 md:pb-4">
                {/* Left Actions */}
                <div className="flex items-center gap-1.5 md:gap-2">
                  <button
                    onClick={() =>
                      toast.info("Sign in to upload your documents.")
                    }
                    type="button"
                    aria-label="Add attachment"
                    className="h-8 w-8 md:h-9 md:w-9 flex items-center justify-center rounded-full border border-[var(--border-light)] text-[var(--text-main)] hover:bg-[var(--bg-main)] transition-colors cursor-pointer"
                  >
                    <Plus size={17} />
                  </button>

                  <button
                    type="button"
                    className="flex items-center gap-1.5 md:gap-2 px-2.5 md:px-3 h-8 md:h-9 rounded-full text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
                  >
                    Lens Pro
                    <ChevronDown size={14} />
                  </button>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-1.5 md:gap-2">
                  <button
                    onClick={() =>
                      toast.info("Sign in to access voice features.")
                    }
                    type="button"
                    aria-label="Voice input"
                    className="h-8 w-8 md:h-9 md:w-9 flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
                  >
                    <Mic size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={handleSendMessage}
                    aria-label="Send message"
                    className="h-8 w-8 md:h-9 md:w-9 flex items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--main)] hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
                  >
                    <ArrowUp size={18} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <p className="text-center mt-2.5 md:mt-4 text-[10px] md:text-[11px] text-[var(--text-muted)] pb-[env(safe-area-inset-bottom)] md:pb-0">
            Lens LM can make mistakes. Verify important information.
          </p>
        </div>
      </div>

      {/* Mobile Auth Bottom Drawer (<768px) */}
      <BottomDrawer
        isOpen={isMobile && isAuthOpen}
        onOpenChange={setIsAuthOpen}
        title="Sign In"
        ariaLabel="Authentication drawer"
      >
        {renderAuthCard()}
      </BottomDrawer>

      {/* Desktop/Laptop Auth Popup Modal (>=768px) */}
      <PopupModal
        title="Sign In"
        ariaLabel="Authentication modal"
        size="xl"
        isOpen={!isMobile && isAuthOpen}
        onOpenChange={setIsAuthOpen}
      >
        {renderAuthCard()}
      </PopupModal>

      {/* Footer hidden on mobile screens (<768px) */}
      <div className="hidden md:block">
        <Footer />
      </div>
    </section>
  );
};

export default Hero;