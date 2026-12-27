// src/ui/ChatBot.jsx
import { useState, useRef, useEffect, useCallback } from "react";
import { Logs, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { getInitialVoiceId } from "../constants/voices";
import { playVoiceAudio, stopActiveAudio } from "../utils/audioPlayer";
import { useVoiceConversation } from "../hooks/useVoiceConversation";

import Source from "./Source";
import EmptyChat from "./EmptyChat";
import SidePanel from "./SidePanel";
import ChatInput from "./ChatInput";
import Navbar from "../layouts/Navbar";
import ChatThread from "../components/chat/ChatThread";
import StarterPrompts from "../components/chat/StarterPrompts";
import LevelTogglePills from "../components/chat/LevelTogglePills";
import VoiceStatusPopup from "../components/chat/VoiceStatusPopup";

const MODELS = ["Lens Mini", "Lens Pro", "Lens Ultra"];
const LEVELS = ["High", "Medium", "Low"];

const ChatBot = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const isLoadingRef = useRef(false);
  const [currentChatId, setCurrentChatId] = useState(null);
  const currentChatIdRef = useRef(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [selectedVoiceId, setSelectedVoiceId] = useState(getInitialVoiceId);
  const [typingMessageId, setTypingMessageId] = useState(null);

  useEffect(() => {
    currentChatIdRef.current = currentChatId;
  }, [currentChatId]);

  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);

  // Shared files state between ChatBot and Source panel
  const [files, setFiles] = useState([]);

  // ElevenLabs audio playback state
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const [audioLoadingIndex, setAudioLoadingIndex] = useState(null);

  // Browser Web Speech API voice input state
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);

  // Model & Level state selectors
  const [selectedModel, setSelectedModel] = useState("Lens Mini");
  const [selectedLevel, setSelectedLevel] = useState("High");
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [isLevelDropdownOpen, setIsLevelDropdownOpen] = useState(false);

  // Mobile drawer states
  const [isMobileSourceOpen, setIsMobileSourceOpen] = useState(false);
  const [isMobileSidePanelOpen, setIsMobileSidePanelOpen] = useState(false);

  useEffect(() => {
    if (!isMobileSidePanelOpen && !isMobileSourceOpen) return;

    const handleKeyDown = (event) => {
      if (
        event.key === "Escape" &&
        !document.querySelector('[data-popup-modal="true"]')
      ) {
        if (isMobileSourceOpen) setIsMobileSourceOpen(false);
        if (isMobileSidePanelOpen) setIsMobileSidePanelOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileSidePanelOpen, isMobileSourceOpen]);

  // Clean up speech recognition & audio on unmount
  useEffect(() => {
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
      stopActiveAudio();
    };
  }, []);

  const resetSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    silenceTimerRef.current = setTimeout(() => {
      recognitionRef.current?.stop();
    }, 3500);
  }, []);

  const handleToggleVoice = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      toast.info("Voice input is not supported in this browser.");
      return;
    }

    if (isListening) {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    // Stop active TTS playback while listening
    stopActiveAudio();
    setSpeakingIndex(null);
    setAudioLoadingIndex(null);

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    const baseText = message.trim();

    recognition.onstart = () => {
      setIsListening(true);
      resetSilenceTimer();
    };

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      const nextValue = baseText
        ? `${baseText} ${transcript}`.trim()
        : transcript;
      setMessage(nextValue);
      resetSilenceTimer();
    };

    recognition.onerror = () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      setIsListening(false);
    };

    recognition.onend = () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [isListening, message, resetSilenceTimer]);

  const handleTypingComplete = useCallback((id) => {
    setTypingMessageId((curr) => (curr === id ? null : curr));
  }, []);

  // Track completed questions based on user message count (capped at 10)
  const completedQuestions = Math.min(
    messages.filter((msg) => msg.sender === "user").length,
    10,
  );

  // Initialize state from sessionStorage if available, default to 70
  const [leftWidth, setLeftWidth] = useState(() => {
    const savedWidth = sessionStorage.getItem("chatLeftWidth");
    return savedWidth ? parseFloat(savedWidth) : 70;
  });

  const isDragging = useRef(false);

  const handleDividerPointerDown = (e) => {
    isDragging.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    e.currentTarget?.setPointerCapture?.(e.pointerId);
  };

  const handleCopy = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);

      setTimeout(() => {
        setCopiedIndex((curr) => (curr === index ? null : curr));
      }, 1800);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  const handlePointerMove = useCallback((e) => {
    if (!isDragging.current) return;
    const clientX = e.clientX ?? e.touches?.[0]?.clientX;
    if (typeof clientX !== "number") return;
    const newWidth = (clientX / window.innerWidth) * 100;

    if (newWidth >= 40 && newWidth <= 75) {
      setLeftWidth(newWidth);
    }
  }, []);

  const handlePointerUp = useCallback(() => {
    if (isDragging.current) {
      isDragging.current = false;
      document.body.style.cursor = "default";
      document.body.style.userSelect = "auto";

      setLeftWidth((currentWidth) => {
        sessionStorage.setItem("chatLeftWidth", currentWidth);
        return currentWidth;
      });
    }
  }, []);

  useEffect(() => {
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  // Send message handler (returns reply payload for hands-free voice playback)
  const handleSend = async (textToSend = message, options = {}) => {
    const text = typeof textToSend === "string" ? textToSend : message;
    if (!text.trim() || isLoadingRef.current) return null;

    if (isListening) {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    const userMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      sender: "user",
      text: text,
      role: "user",
    };

    setTypingMessageId(null);
    setMessages((prev) => [...prev, userMessage]);
    if (options.clearInput || text === message) setMessage("");
    isLoadingRef.current = true;
    setIsLoading(true);

    try {
      let chatId = currentChatIdRef.current;

      if (!chatId) {
        const createRes = await api.post(endpoints.createChat, {
          title: text.slice(0, 30),
        });
        chatId = createRes.data.chat.id;
        currentChatIdRef.current = chatId;
        setCurrentChatId(chatId);
      }

      const response = await api.post(endpoints.sendMessage(chatId), {
        message: text,
        model: selectedModel,
      });

      const replyId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const replyText = response.data.message;
      const botReply = {
        id: replyId,
        sender: "bot",
        text: replyText,
        role: "assistant",
        startedAt: performance.now(),
      };
      setTypingMessageId(replyId);
      setMessages((prev) => [...prev, botReply]);
      return { text: replyText, isError: false };
    } catch (error) {
      console.error("Failed to send message:", error);
      const replyId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const fallbackText =
        "We're unable to connect to the backend server or process your request right now. Please try again.";
      setTypingMessageId(replyId);
      setMessages((prev) => [
        ...prev,
        {
          id: replyId,
          sender: "bot",
          text: fallbackText,
          isError: true,
          startedAt: performance.now(),
        },
      ]);
      return { text: fallbackText, isError: true };
    } finally {
      isLoadingRef.current = false;
      setIsLoading(false);
    }
  };

  // Continuous hands-free two-way voice conversation
  const {
    voiceState,
    isVoiceConversationActive,
    stopConversation: stopVoiceConversation,
    toggleConversation: toggleVoiceConversation,
  } = useVoiceConversation({
    onTranscriptChange: (transcript) => setMessage(transcript),
    onSendMessage: (spokenText) => handleSend(spokenText, { clearInput: true }),
    onBeforeStart: () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
      setIsListening(false);
      stopActiveAudio();
      setSpeakingIndex(null);
      setAudioLoadingIndex(null);
    },
  });

  // Regenerate last bot response
  const handleRegenerate = async () => {
    if (isLoading || messages.length === 0) return;

    const lastUserMsgIndex = [...messages]
      .reverse()
      .findIndex((m) => m.sender === "user");
    if (lastUserMsgIndex === -1) return;

    const actualIndex = messages.length - 1 - lastUserMsgIndex;
    const lastUserText = messages[actualIndex].text;

    setMessages((prev) => prev.slice(0, actualIndex));
    await handleSend(lastUserText);
  };

  // ElevenLabs Text-to-Speech reader
  const handleListen = async (text, index) => {
    if (speakingIndex === index || audioLoadingIndex === index) {
      stopActiveAudio();
      setSpeakingIndex(null);
      setAudioLoadingIndex(null);
      return;
    }

    stopActiveAudio();
    setSpeakingIndex(null);
    setAudioLoadingIndex(index);

    const handleReset = () => {
      setSpeakingIndex(null);
      setAudioLoadingIndex(null);
    };

    try {
      await playVoiceAudio({
        text,
        voiceId: selectedVoiceId,
        onStart: () => {
          setAudioLoadingIndex(null);
          setSpeakingIndex(index);
        },
        onEnd: handleReset,
        onStop: handleReset,
      });
    } catch (error) {
      handleReset();
      toast.error(error.message || "Unable to play voice audio right now.");
    }
  };

  const handleNewChat = () => {
    stopVoiceConversation();
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    recognitionRef.current?.stop();
    setIsListening(false);
    stopActiveAudio();
    setSpeakingIndex(null);
    setAudioLoadingIndex(null);
    setTypingMessageId(null);
    currentChatIdRef.current = null;
    setCurrentChatId(null);
    setMessages([]);
    setMessage("");
    setFiles([]);
    setIsMobileSidePanelOpen(false);
  };

  // Fetch messages and files when choosing an existing chat from the Chat History
  const handleResumeChat = useCallback(async (chatId) => {
    if (!chatId) return;

    stopVoiceConversation();
    stopActiveAudio();
    setSpeakingIndex(null);
    setAudioLoadingIndex(null);
    setTypingMessageId(null);
    currentChatIdRef.current = chatId;
    setCurrentChatId(chatId);
    window.dispatchEvent(new CustomEvent("close-popup-modal"));
    setIsMobileSidePanelOpen(false);
    setIsMobileSourceOpen(false);

    try {
      setIsLoading(true);
      const response = await api.get(endpoints.getChat(chatId));
      const chat = response.data.chat;
      if (chat) {
        const formattedMessages = Array.isArray(chat.messages)
          ? chat.messages.map((msg, idx) => ({
              id: msg._id || msg.id || `${chatId}-${idx}`,
              sender: msg.role === "user" ? "user" : "bot",
              text: msg.content,
              role: msg.role,
            }))
          : [];
        setMessages(formattedMessages);
        setFiles(Array.isArray(chat.files) ? chat.files : []);
      } else {
        setMessages([]);
        setFiles([]);
      }
    } catch (error) {
      console.error("Failed to load chat data:", error);
    } finally {
      isLoadingRef.current = false;
      setIsLoading(false);
    }
  }, [stopVoiceConversation]);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const queryChatId = searchParams.get("chatId");
    const stateChatId = location.state?.resumeChatId;
    const targetChatId = stateChatId || queryChatId;

    if (!targetChatId) return;

    if (queryChatId) {
      searchParams.delete("chatId");
    }
    const nextSearch = searchParams.toString();

    let nextState = location.state;
    if (
      location.state &&
      typeof location.state === "object" &&
      "resumeChatId" in location.state
    ) {
      const restState = { ...location.state };
      delete restState.resumeChatId;
      nextState = Object.keys(restState).length > 0 ? restState : null;
    }

    navigate(
      {
        pathname: location.pathname,
        search: nextSearch ? `?${nextSearch}` : "",
      },
      {
        replace: true,
        state: nextState,
      },
    );

    Promise.resolve().then(() => {
      handleResumeChat(targetChatId);
    });
  }, [
    location.pathname,
    location.search,
    location.state,
    navigate,
    handleResumeChat,
  ]);

  const isEmpty = messages.length === 0;

  return (
    <div className="lens-chat-surface relative flex h-[100dvh] w-full overflow-hidden bg-[var(--bg-main)] text-[var(--text-primary)] antialiased selection:bg-[var(--chat-accent-soft)] selection:text-[var(--text-primary)]">
      {/* Single Seamless Theme-Aware Ambient Bottom Glow across LHS & RHS */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-0 overflow-hidden transition-opacity duration-500 ${
          isEmpty ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Primary broad radial wash spanning the full viewport bottom */}
        <div
          className="absolute inset-x-0 bottom-0 h-[62%] transition-all duration-500"
          style={{
            background:
              "radial-gradient(95% 88% at 54% 108%, var(--mesh-glow-primary) 0%, var(--mesh-glow-secondary) 40%, transparent 78%)",
          }}
        />
        {/* Soft left-side atmospheric bloom */}
        <div
          className="absolute -bottom-28 left-[-8%] h-[380px] w-[58%] rounded-full blur-3xl transition-all duration-500"
          style={{
            background:
              "radial-gradient(circle, var(--mesh-glow-secondary) 0%, transparent 74%)",
          }}
        />
        {/* Soft right-side focal bloom tying LHS and RHS together */}
        <div
          className="absolute -bottom-24 right-[-6%] h-[400px] w-[62%] rounded-full blur-3xl transition-all duration-500"
          style={{
            background:
              "radial-gradient(circle, var(--mesh-glow-tertiary) 0%, transparent 76%)",
          }}
        />
      </div>

      {/* Desktop Left Navigation Rail */}
      <aside className="relative z-10 hidden h-full shrink-0 px-2 bg-transparent md:flex">
        <SidePanel
          onNewChat={handleNewChat}
          selectedVoiceId={selectedVoiceId}
          setSelectedVoiceId={setSelectedVoiceId}
          onResumeChat={handleResumeChat}
          onSelectChat={handleResumeChat}
          selectedChatId={currentChatId}
        />
      </aside>

      {/* Main Chat Column (Shared across Desktop & Mobile) */}
      <div
        style={{ "--desktop-chat-w": `${leftWidth}%` }}
        className="relative z-10 flex h-full w-full min-w-0 flex-1 flex-col overflow-hidden bg-transparent md:flex-none md:w-[var(--desktop-chat-w)] "
      >
        {/* Top Chat Header */}
        <Navbar
          variant="chat"
          onNewChat={handleNewChat}
          onOpenSidePanel={() => setIsMobileSidePanelOpen(true)}
          onOpenSource={() => setIsMobileSourceOpen(true)}
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
          models={MODELS}
          filesCount={files.length}
        />

        {/* Main Content: Empty Hero vs Active Conversation */}
        <div className="relative z-10 flex min-h-0 flex-1 flex-col">
          <AnimatePresence mode="wait" initial={false}>
            {isEmpty ? (
              <EmptyChat key="empty-hero" />
            ) : (
              <ChatThread
                key="active-thread"
                messages={messages}
                isLoading={isLoading}
                typingMessageId={typingMessageId}
                copiedIndex={copiedIndex}
                speakingIndex={speakingIndex}
                audioLoadingIndex={audioLoadingIndex}
                onCopy={handleCopy}
                onRegenerate={handleRegenerate}
                onListen={handleListen}
                onTypingComplete={handleTypingComplete}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Bottom Dock: Starter Prompts + Level Toggle Pills (empty) + Floating Capsule */}
        <div className="relative z-20 shrink-0 pt-1">
          <AnimatePresence>
            {isEmpty && (
              <div key="empty-dock">
                <StarterPrompts
                  disabled={isLoading}
                  onSelectSuggestion={(prompt) => handleSend(prompt)}
                />
                <LevelTogglePills
                  options={LEVELS}
                  value={selectedLevel}
                  onChange={setSelectedLevel}
                  completedQuestions={completedQuestions}
                />
              </div>
            )}
          </AnimatePresence>

          <div className="relative">
            <VoiceStatusPopup
              isActive={isVoiceConversationActive}
              voiceState={voiceState}
              onEnd={stopVoiceConversation}
            />
            <ChatInput
            message={message}
            setMessage={setMessage}
            handleSend={() => handleSend(message)}
            isLoading={isLoading}
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
            selectedLevel={selectedLevel}
            setSelectedLevel={setSelectedLevel}
            isModelDropdownOpen={isModelDropdownOpen}
            setIsModelDropdownOpen={setIsModelDropdownOpen}
            isLevelDropdownOpen={isLevelDropdownOpen}
            setIsLevelDropdownOpen={setIsLevelDropdownOpen}
            models={MODELS}
            levels={LEVELS}
            completedQuestions={completedQuestions}
            filesCount={files.length}
            isListening={isListening}
            onToggleVoice={handleToggleVoice}
            voiceState={voiceState}
            isVoiceConversationActive={isVoiceConversationActive}
            onToggleVoiceConversation={toggleVoiceConversation}
            onOpenUpload={() => {
              if (window.innerWidth < 768) {
                setIsMobileSourceOpen(true);
              } else {
                document.getElementById("source-file-input")?.click();
              }
            }}
            />
          </div>
        </div>
      </div>

      {/* Desktop Draggable Divider with 4px gap between LHS and RHS */}
      <div
        onPointerDown={handleDividerPointerDown}
        className="group relative z-20 hidden w-[6px] touch-none md:border md:border-[var(--border-subtle)]/50 shrink-0 cursor-col-resize items-center justify-center bg-transparent md:flex"
        title="Drag to resize panels"
      >
        <div className="h-8 w-0.5 rounded-full bg-[var(--border-strong)]/40 transition-colors group-hover:bg-[var(--chat-accent)]" />
      </div>

      {/* Desktop Right Sources Panel */}
      <div className="relative z-10 hidden h-full min-w-0 flex-1 overflow-hidden bg-transparent md:block">
        <Source
          chatId={currentChatId}
          onChatCreated={(newId) => setCurrentChatId(newId)}
          files={files}
          setFiles={setFiles}
        />
      </div>

      {/* ==================== MOBILE DRAWERS ==================== */}
      <AnimatePresence>
        {/* Left Slide-Over Navigation & History Drawer */}
        {isMobileSidePanelOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileSidePanelOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[3px] md:hidden"
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 36 }}
              aria-label="Chat history and navigation"
              style={{ boxShadow: "var(--shadow-popover)" }}
              className="fixed inset-y-0 left-0 z-50 flex w-[84%] max-w-[312px] flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] backdrop-blur-2xl md:hidden"
            >
              <div className="min-h-0 flex-1 overflow-y-auto">
                <SidePanel
                  onNewChat={handleNewChat}
                  onCloseDrawer={() => setIsMobileSidePanelOpen(false)}
                  selectedVoiceId={selectedVoiceId}
                  setSelectedVoiceId={setSelectedVoiceId}
                  onResumeChat={handleResumeChat}
                  onSelectChat={handleResumeChat}
                  selectedChatId={currentChatId}
                />
              </div>
            </motion.aside>
          </>
        )}

        {/* Bottom Source Panel Drawer (Mobile) */}
        {isMobileSourceOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileSourceOpen(false)}
              aria-hidden="true"
              className="fixed inset-0 z-40 bg-black/35 backdrop-blur-[3px] md:hidden"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: "0%" }}
              exit={{ y: "100%" }}
              transition={{
                duration: 0.36,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{ boxShadow: "var(--shadow-popover)" }}
              className="fixed inset-x-0 top-[26%] bottom-0 z-50 flex flex-col overflow-hidden rounded-t-3xl border-t border-[var(--border-subtle)] bg-[var(--bg-main)] md:hidden"
            >
              <div className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-[var(--border-strong)]/40" />
              <div className="flex shrink-0 items-center justify-between px-5 py-3">
                <h2 className="flex items-center gap-2.5 text-[18px] font-light tracking-tight text-[var(--text-primary)] font-heading">
                  <Logs size={17} className="text-[var(--chat-accent)]" />
                  <span>Sources</span>
                  {files.length > 0 && (
                    <span className="rounded-full bg-[var(--chat-accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--chat-accent)]">
                      {files.length}
                    </span>
                  )}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsMobileSourceOpen(false)}
                  aria-label="Close sources drawer"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--icon-muted)] transition-colors hover:bg-[var(--bg-hover)] hover:text-[var(--icon-primary)]"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-hidden">
                <Source
                  chatId={currentChatId}
                  onChatCreated={(newId) => setCurrentChatId(newId)}
                  files={files}
                  setFiles={setFiles}
                />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ChatBot;
