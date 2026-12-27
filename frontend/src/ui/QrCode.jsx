import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Check, Coffee } from "lucide-react";
import PopupModal from "../components/PopupModal";

const QrCode = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const upiId = "joydeeprnp8821@okicici";
  const payeeName = "Joydeep";
  const amount = "100.00";

  const upiString = `upi://pay?pa=${encodeURIComponent(
    upiId,
  )}&pn=${encodeURIComponent(payeeName)}&am=${encodeURIComponent(
    amount,
  )}&cu=INR`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(upiId);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = upiId;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";

      document.body.appendChild(textarea);
      textarea.select();

      const success = document.execCommand("copy");
      document.body.removeChild(textarea);

      if (!success) return;
    }

    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePay = () => {
    window.location.href = upiString;
  };

  return (
    <>
      {/* Trigger Button */}
      <button type="button" onClick={() => setIsOpen(true)} className="">
        <Coffee
          size={16}
          className="text-[var(--text-secondary)] hover:text-[var(--google-green)] "
        />
      </button>

      {/* Modal Backdrop & Centered Popup */}
      <PopupModal
        title="Buy me a Chai"
        ariaLabel="Buy me a Chai"
        size="2xl"
        isOpen={isOpen}
        onOpenChange={setIsOpen}
      >
        <div
          style={{
            boxShadow: "var(--shadow-popover)",
            backgroundColor: "var(--bg-popover)",
            backgroundImage: `
              radial-gradient(circle at 15% 15%, color-mix(in srgb, var(--google-red) 10%, transparent) 0%, transparent 50%),
              radial-gradient(circle at 85% 85%, color-mix(in srgb, var(--google-green) 10%, transparent) 0%, transparent 50%),
              radial-gradient(circle at 85% 15%, color-mix(in srgb, var(--google-yellow) 5%, transparent) 0%, transparent 40%),
              radial-gradient(circle at 15% 85%, color-mix(in srgb, var(--google-blue) 5%, transparent) 0%, transparent 40%),
              linear-gradient(145deg, var(--bg-card) 0%, var(--bg-secondary) 100%)
            `,
          }}
          className="relative mx-auto flex max-h-[calc(100dvh-2rem)] min-h-[min(37.5rem,calc(100dvh-2rem))] w-full flex-col items-center overflow-y-auto rounded-2xl border border-[var(--border-subtle)] px-5 pb-6 text-[var(--text-primary)] backdrop-blur-xl transition-colors duration-500 sm:max-h-[calc(100dvh-3rem)] sm:min-h-[min(37.5rem,calc(100dvh-3rem))] sm:px-8"
        >
          {/* Heading */}
          <div className="mt-8 sm:mt-10 w-full max-w-lg text-center">
            <h2 className="flex items-center justify-center gap-4 text-sm font-bold uppercase tracking-[0.22em] text-[var(--text-main)]">
              Buy me a Chai{" "}
              <span>
                <Coffee
                  size={18}
                  className="text-[var(--google-green)]"
                  strokeWidth={2.5}
                />
              </span>
            </h2>

            <p className="mx-auto mt-4 max-w-sm text-xs leading-[1.8] text-[var(--text-secondary)]">
              If this AI chatbot made your day a little easier, you know what
              to do. One cup of chai keeps the ideas flowing and the code
              adda!
            </p>
          </div>

          {/* QR Code */}
          <div className="mt-7 flex items-center justify-center rounded-[22px] border border-[var(--border-light)] bg-[var(--bg-secondary)] p-4 shadow-xl">
            <QRCodeSVG
              value={upiString}
              size={248}
              level="H"
              marginSize={2}
              bgColor="transparent"
              fgColor="currentColor"
              title="Scan to pay Joydeep using UPI"
              className="block h-auto w-full max-w-[248px] text-[var(--text-main)]"
              imageSettings={{
                src: "/qr_logo.svg",
                height: 40,
                width: 40,
                excavate: true, // clears the QR modules behind the logo so it stays scannable
              }}
            />
          </div>

          {/* Scan Instruction */}
          <p className="mt-4 text-xs font-medium tracking-wide text-[var(--text-muted)]">
            Scan with any UPI app
          </p>

          {/* UPI ID Copy Pill */}
          <div className="mt-5 flex max-w-full items-center gap-3 rounded-full border border-[var(--border-light)] bg-[var(--bg-secondary)] py-1.5 pl-5 pr-2 shadow-inner">
            <span className="max-w-[220px] truncate text-sm tracking-wider font-light text-[var(--text-main)]">
              {upiId}
            </span>

            <button
              type="button"
              onClick={handleCopy}
              aria-label={copied ? "UPI ID copied" : "Copy UPI ID"}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border-light)] bg-[var(--bg-card)] px-3 py-2 text-[10px] font-semibold text-[var(--text-secondary)] transition-all duration-200 hover:border-[var(--google-green)] hover:text-[var(--google-green)] active:scale-95"
            >
              {copied ? (
                <>
                  <Check
                    size={12}
                    className="text-[var(--google-green)]"
                    strokeWidth={3}
                  />
                  COPIED
                </>
              ) : (
                <>
                  <Copy size={12} />
                  COPY
                </>
              )}
            </button>
          </div>

          {/* Direct UPI Payment */}
          <button
            type="button"
            onClick={handlePay}
            className="mt-4 rounded-full px-5 py-2 text-xs text-[var(--text-muted)] transition hover:bg-[var(--bg-secondary)] hover:text-[var(--google-red)]"
          >
            Open UPI app ↗
          </button>
        </div>
      </PopupModal>
    </>
  );
};

export default QrCode;
