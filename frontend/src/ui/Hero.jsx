import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ChevronDown, Mic, Plus, ArrowUp, Sparkles } from "lucide-react";
import Navbar from "../layouts/Navbar";
import Footer from "../layouts/Footer";
import { DottedGlowBackground } from "../components/DottedGlowBackground";
import PopupModal from "../components/PopupModal";
import AuthCard from "../ui/AuthCard";
import { toast } from "sonner";

const Hero = () => {
  const glowBoxRef = useRef(null);
  const [prompt, setPrompt] = useState("");
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [socialMessage, setSocialMessage] = useState("");

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Continuous premium light sweep
      gsap.fromTo(
        glowBoxRef.current,
        {
          "--glow-angle": "0deg",
        },
        {
          "--glow-angle": "360deg",
          duration: 8,
          repeat: -1,
          ease: "none",
        },
      );

      // Subtle ambient breathing effect
      gsap.to(".ambient-glow", {
        opacity: 0.75,
        scale: 1.04,
        duration: 3.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    }, glowBoxRef);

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

  const lCornerSweepGradient = `
    conic-gradient(
      from var(--glow-angle, 0deg) at 50% 50%,
      transparent 0deg,
      transparent 235deg,
      var(--google-blue) 255deg,
      var(--google-red) 270deg,
      var(--google-yellow) 285deg,
      var(--google-green) 300deg,
      rgba(255,255,255,0.9) 310deg,
      transparent 325deg,
      transparent 360deg
    )
  `;

  return (
    <section className="relative min-h-screen px-5 md:px-12 py-4 overflow-hidden bg-[var(--bg-main)] text-[var(--text-main)]">
      {/* Background Decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute w-[500px] h-[500px] rounded-full bg-[var(--accent-primary)] opacity-[0.04] blur-[140px] -top-40 left-1/2 -translate-x-1/2" />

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

      <div className="relative z-10 min-h-[85vh] flex flex-col items-center justify-center">
        {/* Welcome Text */}
        <div className="flex flex-col items-center text-center mb-10">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border-light)]/60 bg-[var(--bg-secondary)]/70 text-xs mb-7 backdrop-blur-md">
            <Sparkles size={13} className="text-[var(--accent-primary)]" />

            <span className="text-[var(--text-secondary)]">
              Your intelligent document companion
            </span>
          </div>

          <h1 className="text-4xl md:text-7xl font-extralight font-heading tracking-tight text-[var(--text-main)]">
            Think deeper, &amp;
            <br />
            <span className="text-[var(--text-secondary)]">
              Discover that matters.
            </span>
          </h1>

          <p className="mt-5 text-sm md:text-base text-[var(--text-secondary)] max-w-md leading-relaxed">
            Your documents have answers. Ask questions, explore ideas, and
            uncover insights with Lens LM.
          </p>
        </div>

        {/* Prompt Box */}
        <div className="w-full max-w-2xl">
          <div
            ref={glowBoxRef}
            className="group relative rounded-3xl shadow-xl shadow-[var(--main)]/10"
          >
            {/* Ambient Diffused Glow */}
            <div
              aria-hidden="true"
              className="ambient-glow pointer-events-none absolute -inset-5 rounded-[2rem] blur-2xl opacity-40"
              style={{
                background: lCornerSweepGradient,
              }}
            />

            {/* Primary Moving Light */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-[2px] rounded-3xl opacity-70 blur-[5px] transition-opacity duration-700 group-hover:opacity-100 group-focus-within:opacity-100"
              style={{
                background: lCornerSweepGradient,
              }}
            />

            {/* Fine Illuminated Border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-px rounded-3xl opacity-50"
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
            <div className="relative z-10 rounded-3xl border border-[var(--border-light)] bg-[var(--bg-secondary)] transition-colors duration-300">
              <textarea
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask anything about your documents..."
                className="w-full resize-none bg-transparent outline-none px-6 pt-6 pb-3 text-sm md:text-base text-[var(--text-main)] placeholder:text-[var(--text-muted)]"
              />

              {/* Actions */}
              <div className="flex items-center justify-between px-4 pb-4">
                {/* Left Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      toast.info("Sign in to upload your documents.")
                    }
                    type="button"
                    aria-label="Add attachment"
                    className="h-9 w-9 flex items-center justify-center rounded-full border border-[var(--border-light)] text-[var(--text-main)] hover:bg-[var(--bg-main)] transition-colors cursor-pointer"
                  >
                    <Plus size={18} />
                  </button>

                  <button
                    type="button"
                    className="flex items-center gap-2 px-3 h-9 rounded-full text-xs text-[var(--text-secondary)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
                  >
                    Lens Pro
                    <ChevronDown size={14} />
                  </button>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toast.info("Sign in to access voice features.")}
                    type="button"
                    aria-label="Voice input"
                    className="h-9 w-9 flex items-center justify-center rounded-full text-[var(--text-secondary)] hover:bg-[var(--bg-main)] hover:text-[var(--text-main)] transition-colors cursor-pointer"
                  >
                    <Mic size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={handleSendMessage}
                    aria-label="Send message"
                    className="h-9 w-9 flex items-center justify-center rounded-full bg-[var(--accent-primary)] text-[var(--main)] hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
                  >
                    <ArrowUp size={19} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <p className="text-center mt-4 text-[11px] text-[var(--text-muted)]">
            Lens LM can make mistakes. Verify important information.
          </p>
        </div>
      </div>

      <PopupModal
        title="Sign In"
        ariaLabel="Authentication modal"
        size="xl"
        isOpen={isAuthOpen}
        onOpenChange={setIsAuthOpen}
      >
        <AuthCard
          authMode={authMode}
          onModeChange={handleAuthModeChange}
          loading={authLoading}
          onLoadingChange={setAuthLoading}
          socialMessage={socialMessage}
          onSocialMessageChange={setSocialMessage}
        />
      </PopupModal>

      <Footer />
    </section>
  );
};

export default Hero;
