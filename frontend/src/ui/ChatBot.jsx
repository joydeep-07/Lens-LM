// src/ui/ChatBot.jsx
import { useState, useRef, useEffect, useCallback } from "react";
import { Logs, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { toast } from "sonner";
import api from "../api/axios";
import endpoints from "../api/endpoints";
import { selectSettings, selectSupportedModels } from "../redux/settingsSlice";
import { getInitialVoiceId } from "../constants/voices";
import { playVoiceAudio, stopActiveAudio } from "../utils/audioPlayer";
import {
  getSpeechSpeedRate,
  speakWithBrowserSynthesis,
  stopBrowserSpeech,
} from "../utils/browserSpeech";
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

const MIN_CHAT_WIDTH = 40;
const MAX_CHAT_WIDTH = 75;
const DEFAULT_CHAT_WIDTH = 70;
const MAX_OVERSCROLL = 2.2;

const SIDEBAR_WIDTH_COLLAPSED = 64;
const SIDEBAR_WIDTH_EXPANDED = 248;

const SIDEBAR_SPRING = {
  type: "spring",
  stiffness: 380,
  damping: 36,
  mass: 0.85,
};

const RESIZE_SPRING = {
  stiffness: 600,
  damping: 44,
  mass: 0.45,
  restDelta: 0.01,
  restSpeed: 0.01,
};

const DIVIDER_HANDLE_SPRING = {
  type: "spring",
  stiffness: 520,
  damping: 34,
  mass: 0.6,
};

const clampChatWidth = (value) =>
  Math.min(MAX_CHAT_WIDTH, Math.max(MIN_CHAT_WIDTH, value));

const getInitialChatWidth = () => {
  if (typeof window === "undefined") return DEFAULT_CHAT_WIDTH;
  const savedWidth = parseFloat(sessionStorage.getItem("chatLeftWidth"));
  return Number.isFinite(savedWidth)
    ? clampChatWidth(savedWidth)
    : DEFAULT_CHAT_WIDTH;
};

const applyRubberBand = (value, min, max, maxOverscroll = MAX_OVERSCROLL) => {
  if (value < min) {
    const over = min - value;
    return min - maxOverscroll * (1 - Math.exp(-over / 14));
  }
  if (value > max) {
    const over = value - max;
    return max + maxOverscroll * (1 - Math.exp(-over / 14));
  }
  return value;
};

const ChatBot = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const userSettings = useSelector(selectSettings);
  const supportedModels = useSelector(selectSupportedModels);
  const availableModelIds = supportedModels.length
    ? supportedModels.map((m) => m.id)
    : MODELS;

  const chatPrefs = userSettings.chat;
  const voicePrefs = userSettings.voice;
  const aiPrefs = userSettings.ai;
  const docPrefs = userSettings.documents;
  const privacyPrefs = userSettings.privacy;

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const isLoadingRef = useRef(false);
  const [currentChatId, setCurrentChatId] = useState(null);
  const currentChatIdRef = useRef(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [selectedVoiceIdOverride, setSelectedVoiceIdOverride] =
    useState(getInitialVoiceId);
  const selectedVoiceId = voicePrefs.selectedVoiceId || selectedVoiceIdOverride;
  const setSelectedVoiceId = (next) => setSelectedVoiceIdOverride(next);
  const [typingMessageId, setTypingMessageId] = useState(null);
  const [sourcePanelOverride, setSourcePanelOverride] = useState(null);
  const isSourcePanelOpen =
    sourcePanelOverride ?? docPrefs.defaultSourcePanel !== "closed";
  const setIsSourcePanelOpen = (next) => setSourcePanelOverride(next);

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
  const [modelOverride, setModelOverride] = useState(null);
  const selectedModel =
    modelOverride && availableModelIds.includes(modelOverride)
      ? modelOverride
      : aiPrefs.defaultModel && availableModelIds.includes(aiPrefs.defaultModel)
        ? aiPrefs.defaultModel
        : "Lens Mini";
  const setSelectedModel = (next) => setModelOverride(next);
  const [selectedLevel, setSelectedLevel] = useState("High");
  const [isModelDropdownOpen, setIsModelDropdownOpen] = useState(false);
  const [isLevelDropdownOpen, setIsLevelDropdownOpen] = useState(false);

  // Listen to privacy events (Clear All Chats / Delete Document)
  useEffect(() => {
    const handleChatsCleared = () => {
      stopActiveAudio();
      stopBrowserSpeech();
      setTypingMessageId(null);
      currentChatIdRef.current = null;
      setCurrentChatId(null);
      setMessages([]);
      setFiles([]);
    };

    const handleFileDeleted = (event) => {
      const deletedFileId = event.detail?.fileId;
      if (!deletedFileId) return;
      setFiles((prev) =>
        prev.filter((f) => String(f._id || f.id) !== String(deletedFileId)),
      );
    };

    window.addEventListener("lenslm:chats-cleared", handleChatsCleared);
    window.addEventListener("lenslm:file-deleted", handleFileDeleted);
    return () => {
      window.removeEventListener("lenslm:chats-cleared", handleChatsCleared);
      window.removeEventListener("lenslm:file-deleted", handleFileDeleted);
    };
  }, []);

  // Mobile drawer states
  const [isMobileSourceOpen, setIsMobileSourceOpen] = useState(false);
  const [isMobileSidePanelOpen, setIsMobileSidePanelOpen] = useState(false);

  // Desktop left sidebar expanded/collapsed state
  const [isDesktopSidebarOpen, setIsDesktopSidebarOpen] = useState(false);
  const toggleDesktopSidebar = useCallback(
    () => setIsDesktopSidebarOpen((prev) => !prev),
    [],
  );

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
      stopBrowserSpeech();
    };
  }, []);

  // Stop active playback immediately if voice output is disabled in Settings
  useEffect(() => {
    if (voicePrefs.voiceOutput === false) {
      stopActiveAudio();
      stopBrowserSpeech();
    }
  }, [voicePrefs.voiceOutput]);

  // Stop active recognition immediately if voice input is disabled in Settings
  useEffect(() => {
    if (voicePrefs.voiceInput === false) {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
    }
  }, [voicePrefs.voiceInput]);

  const resetSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
    }
    silenceTimerRef.current = setTimeout(() => {
      recognitionRef.current?.stop();
    }, 3500);
  }, []);

  const handleToggleVoice = useCallback(() => {
    if (voicePrefs.voiceInput === false) {
      toast.info("Voice input is disabled in Voice Settings.");
      return;
    }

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
    stopBrowserSpeech();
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
  }, [isListening, message, resetSilenceTimer, voicePrefs.voiceInput]);

  const handleTypingComplete = useCallback((id) => {
    setTypingMessageId((curr) => (curr === id ? null : curr));
  }, []);

  // Track completed questions based on user message count (capped at 10)
  const completedQuestions = Math.min(
    messages.filter((msg) => msg.sender === "user").length,
    10,
  );

  // Initialize Motion-driven width from sessionStorage if available, default to 70
  const prefersReducedMotion = useReducedMotion();
  const layoutContainerRef = useRef(null);
  const workspaceRef = useRef(null);
  const [initialChatWidth] = useState(getInitialChatWidth);
  const leftWidthTarget = useMotionValue(initialChatWidth);
  const smoothLeftWidth = useSpring(leftWidthTarget, RESIZE_SPRING);
  const desktopChatWidthVar = useTransform(smoothLeftWidth, (v) => `${v}%`);
  const [isResizing, setIsResizing] = useState(false);
  const [isDividerHovered, setIsDividerHovered] = useState(false);

  const isDragging = useRef(false);
  const dragStartRef = useRef({
    pointerX: 0,
    startWidth: DEFAULT_CHAT_WIDTH,
    containerWidth: 1,
  });

  const handleDividerPointerDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (e.pointerType === "mouse") e.preventDefault();

    const containerWidth =
      workspaceRef.current?.getBoundingClientRect().width ||
      layoutContainerRef.current?.getBoundingClientRect().width ||
      window.innerWidth ||
      1;
    const currentWidth = clampChatWidth(leftWidthTarget.get());

    dragStartRef.current = {
      pointerX: e.clientX,
      startWidth: currentWidth,
      containerWidth,
    };
    isDragging.current = true;
    setIsResizing(true);
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    try {
      e.currentTarget?.setPointerCapture?.(e.pointerId);
    } catch {
      // Ignore pointer capture errors on synthetic events
    }
  };

  const handleDividerDoubleClick = useCallback(() => {
    if (prefersReducedMotion) {
      leftWidthTarget.jump(DEFAULT_CHAT_WIDTH);
      smoothLeftWidth.jump(DEFAULT_CHAT_WIDTH);
    } else {
      leftWidthTarget.set(DEFAULT_CHAT_WIDTH);
    }
    sessionStorage.setItem("chatLeftWidth", String(DEFAULT_CHAT_WIDTH));
  }, [leftWidthTarget, smoothLeftWidth, prefersReducedMotion]);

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

  const handlePointerMove = useCallback(
    (e) => {
      if (!isDragging.current) return;
      const clientX = e.clientX ?? e.touches?.[0]?.clientX;
      if (typeof clientX !== "number") return;

      const { pointerX, startWidth, containerWidth } = dragStartRef.current;
      const deltaPct = ((clientX - pointerX) / containerWidth) * 100;
      const rawWidth = startWidth + deltaPct;

      if (prefersReducedMotion) {
        const clamped = clampChatWidth(rawWidth);
        leftWidthTarget.jump(clamped);
        smoothLeftWidth.jump(clamped);
        return;
      }

      leftWidthTarget.set(
        applyRubberBand(rawWidth, MIN_CHAT_WIDTH, MAX_CHAT_WIDTH),
      );
    },
    [leftWidthTarget, smoothLeftWidth, prefersReducedMotion],
  );

  const handlePointerUp = useCallback(() => {
    if (!isDragging.current) return;
    isDragging.current = false;
    setIsResizing(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";

    const clamped = clampChatWidth(leftWidthTarget.get());
    if (prefersReducedMotion) {
      leftWidthTarget.jump(clamped);
      smoothLeftWidth.jump(clamped);
    } else {
      leftWidthTarget.set(clamped);
    }
    sessionStorage.setItem("chatLeftWidth", clamped.toFixed(2));
  }, [leftWidthTarget, smoothLeftWidth, prefersReducedMotion]);

  useEffect(() => {
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      if (isDragging.current) {
        isDragging.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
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
      createdAt: new Date().toISOString(),
    };

    const previousMessages = messages;
    setTypingMessageId(null);
    setMessages((prev) => [...prev, userMessage]);
    if (options.clearInput || text === message) setMessage("");
    isLoadingRef.current = true;
    setIsLoading(true);

    try {
      let chatId = currentChatIdRef.current;
      const shouldSaveHistory = privacyPrefs.saveChatHistory !== false;
      let response;

      if (!chatId && !shouldSaveHistory) {
        // Ephemeral chat: never persisted to MongoDB while Save Chat History is off
        response = await api.post(endpoints.sendEphemeralMessage, {
          message: text,
          model: selectedModel,
          history: previousMessages.map((m) => ({
            role: m.sender === "user" ? "user" : "assistant",
            content: m.text,
          })),
        });
      } else {
        if (!chatId) {
          const createRes = await api.post(endpoints.createChat, {
            title: text.slice(0, 30),
          });
          chatId = createRes.data.chat.id;
          currentChatIdRef.current = chatId;
          setCurrentChatId(chatId);
        }

        response = await api.post(endpoints.sendMessage(chatId), {
          message: text,
          model: selectedModel,
        });
      }

      const replyId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const replyText = response.data.message;
      const replyCitations = Array.isArray(response.data.citations)
        ? response.data.citations
        : [];
      const botReply = {
        id: replyId,
        sender: "bot",
        text: replyText,
        role: "assistant",
        citations: replyCitations,
        createdAt: new Date().toISOString(),
        startedAt: performance.now(),
      };
      setTypingMessageId(replyId);
      setMessages((prev) => [...prev, botReply]);

      // Auto-read response with browser Speech Synthesis when enabled (and not in hands-free mode, which speaks itself)
      if (
        !options.fromVoiceConversation &&
        voicePrefs.autoReadResponses &&
        voicePrefs.voiceOutput !== false
      ) {
        speakWithBrowserSynthesis({
          text: replyText,
          voiceIdentifier: voicePrefs.selectedBrowserVoice,
          speed: voicePrefs.speechSpeed,
        });
      }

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
          createdAt: new Date().toISOString(),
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
    voiceSettings: voicePrefs,
    onTranscriptChange: (transcript) => setMessage(transcript),
    onSendMessage: (spokenText) =>
      handleSend(spokenText, { clearInput: true, fromVoiceConversation: true }),
    onBeforeStart: () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      recognitionRef.current?.stop();
      setIsListening(false);
      stopActiveAudio();
      stopBrowserSpeech();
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
    if (voicePrefs.voiceOutput === false) {
      toast.info("Voice output is disabled in Voice Settings.");
      return;
    }

    if (speakingIndex === index || audioLoadingIndex === index) {
      stopActiveAudio();
      stopBrowserSpeech();
      setSpeakingIndex(null);
      setAudioLoadingIndex(null);
      return;
    }

    stopActiveAudio();
    stopBrowserSpeech();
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
        playbackRate: getSpeechSpeedRate(voicePrefs.speechSpeed),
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
    stopBrowserSpeech();
    setSpeakingIndex(null);
    setAudioLoadingIndex(null);
    setTypingMessageId(null);
    currentChatIdRef.current = null;
    setCurrentChatId(null);
    setMessages([]);
    setMessage("");
    setFiles([]);
    setIsMobileSidePanelOpen(false);
    setIsSourcePanelOpen(docPrefs.defaultSourcePanel !== "closed");
  };

  // Fetch messages and files when choosing an existing chat from the Chat History
  const handleResumeChat = useCallback(
    async (chatId) => {
      if (!chatId) return;

      stopVoiceConversation();
      stopActiveAudio();
      stopBrowserSpeech();
      setSpeakingIndex(null);
      setAudioLoadingIndex(null);
      setTypingMessageId(null);
      currentChatIdRef.current = chatId;
      setCurrentChatId(chatId);
      window.dispatchEvent(new CustomEvent("close-popup-modal"));
      setIsMobileSidePanelOpen(false);
      setIsMobileSourceOpen(false);
      setIsSourcePanelOpen(docPrefs.defaultSourcePanel !== "closed");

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
                createdAt: msg.createdAt,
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
    },
    [stopVoiceConversation, docPrefs.defaultSourcePanel],
  );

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

  const isDividerActive = isResizing || isDividerHovered;

  return (
    <div
      ref={layoutContainerRef}
      className="lens-chat-surface relative flex h-[100dvh] w-full overflow-hidden bg-[var(--bg-main)] text-[var(--text-primary)] antialiased selection:bg-[var(--chat-accent-soft)] selection:text-[var(--text-primary)]"
    >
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

      {/* Desktop Left Navigation Rail (smoothly expands/collapses) */}
      <motion.aside
        initial={false}
        animate={{
          width: isDesktopSidebarOpen
            ? SIDEBAR_WIDTH_EXPANDED
            : SIDEBAR_WIDTH_COLLAPSED,
        }}
        transition={prefersReducedMotion ? { duration: 0 } : SIDEBAR_SPRING}
        className={`relative z-10 hidden h-full shrink-0 overflow-hidden bg-transparent transition-[border-color] duration-200 md:flex md:border-r ${
          isDesktopSidebarOpen
            ? "md:border-[var(--border-subtle)]/60"
            : "md:border-transparent"
        }`}
      >
        <SidePanel
          onNewChat={handleNewChat}
          selectedVoiceId={selectedVoiceId}
          setSelectedVoiceId={setSelectedVoiceId}
          onResumeChat={handleResumeChat}
          onSelectChat={handleResumeChat}
          selectedChatId={currentChatId}
          isDesktopExpanded={isDesktopSidebarOpen}
          onToggleDesktopSidebar={toggleDesktopSidebar}
        />
      </motion.aside>

      {/* Workspace container: contracts/expands in real time with the desktop sidebar */}
      <div
        ref={workspaceRef}
        className="relative z-10 flex h-full min-w-0 flex-1 overflow-hidden"
      >
        {/* Main Chat Column (Shared across Desktop & Mobile) */}
        <motion.div
          style={
            isSourcePanelOpen
              ? { "--desktop-chat-w": desktopChatWidthVar }
              : undefined
          }
          className={`relative z-10 flex h-full w-full min-w-0 flex-1 flex-col overflow-hidden bg-transparent ${
            isSourcePanelOpen ? "md:flex-none md:w-[var(--desktop-chat-w)]" : ""
          } ${isResizing ? "md:will-change-[width]" : ""}`}
        >
        {/* Top Chat Header */}
        <Navbar
          variant="chat"
          onNewChat={handleNewChat}
          onOpenSidePanel={() => setIsMobileSidePanelOpen(true)}
          onOpenSource={() => setIsMobileSourceOpen(true)}
          selectedModel={selectedModel}
          setSelectedModel={setSelectedModel}
          models={availableModelIds}
          filesCount={files.length}
          isSourceCollapsed={!isSourcePanelOpen}
          onExpandSource={() => setIsSourcePanelOpen(true)}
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
                autoScroll={chatPrefs.autoScroll !== false}
                showTimestamps={Boolean(chatPrefs.showTimestamps)}
                markdownRendering={chatPrefs.markdownRendering !== false}
                codeSyntaxHighlighting={
                  chatPrefs.codeSyntaxHighlighting !== false
                }
                citationDisplay={docPrefs.citationDisplay !== false}
                sourcePreview={docPrefs.sourcePreview !== false}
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
              models={availableModelIds}
              levels={LEVELS}
              completedQuestions={completedQuestions}
              filesCount={files.length}
              isListening={isListening}
              onToggleVoice={handleToggleVoice}
              voiceState={voiceState}
              isVoiceConversationActive={isVoiceConversationActive}
              onToggleVoiceConversation={toggleVoiceConversation}
              enterToSend={chatPrefs.enterToSend !== false}
              voiceInputEnabled={voicePrefs.voiceInput !== false}
              onOpenUpload={() => {
                if (window.innerWidth < 768) {
                  setIsMobileSourceOpen(true);
                } else {
                  setIsSourcePanelOpen(true);
                  setTimeout(() => {
                    document.getElementById("source-file-input")?.click();
                  }, 0);
                }
              }}
            />
          </div>
        </div>
      </motion.div>

      {isSourcePanelOpen && (
        <>
          {/* Desktop Draggable Divider */}
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize chat and sources panels"
            aria-valuemin={MIN_CHAT_WIDTH}
            aria-valuemax={MAX_CHAT_WIDTH}
            onPointerDown={handleDividerPointerDown}
            onPointerEnter={() => setIsDividerHovered(true)}
            onPointerLeave={() => setIsDividerHovered(false)}
            onLostPointerCapture={handlePointerUp}
            onDoubleClick={handleDividerDoubleClick}
            className="relative hidden w-[5px] touch-none bg-[var(--bg-main)]/80 z-40 md:border-x md:border-[var(--border-subtle)]/50 shrink-0 cursor-col-resize items-center justify-center md:flex before:absolute before:inset-y-0 before:-left-1.5 before:-right-1.5 before:content-['']"
            title="Drag to resize panels · Double-click to reset"
          >
            {/* Tactile center grab handle */}
            <motion.div
              aria-hidden="true"
              initial={false}
              animate={{
                height: isResizing ? 64 : isDividerHovered ? 48 : 32,
                width: isResizing ? 3.5 : isDividerHovered ? 3 : 2,
                opacity: isDividerActive ? 1 : 0.45,
                boxShadow: isResizing
                  ? "0 0 12px var(--chat-accent-soft)"
                  : "0 0 0px transparent",
              }}
              transition={DIVIDER_HANDLE_SPRING}
              className={`pointer-events-none relative z-10 rounded-full transition-colors duration-150 ${
                isDividerActive
                  ? "bg-[var(--chat-accent)]"
                  : "bg-[var(--border-strong)]"
              }`}
            />
          </div>

          {/* Desktop Right Sources Panel */}
          <div className="relative z-10 hidden h-full min-w-0 flex-1 overflow-hidden bg-transparent md:block">
            <Source
              chatId={currentChatId}
              onChatCreated={(newId) => setCurrentChatId(newId)}
              files={files}
              setFiles={setFiles}
              sourcePreview={docPrefs.sourcePreview !== false}
              onCollapse={() => setIsSourcePanelOpen(false)}
            />
          </div>
        </>
      )}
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
                  sourcePreview={docPrefs.sourcePreview !== false}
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
