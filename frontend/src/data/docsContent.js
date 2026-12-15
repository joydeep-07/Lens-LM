// Verified Lens LM documentation, support, and privacy content.
// Every capability, limit, model, endpoint, and behavior documented here is
// derived directly from the active frontend and backend implementation.

export const DOC_SECTIONS = [
  {
    id: "documentation",
    label: "Documentation",
    shortDesc: "Guides, features, and how Lens LM works",
    defaultTopic: "what-is-lens-lm",
  },
  {
    id: "support",
    label: "Support",
    shortDesc: "FAQs, troubleshooting, and diagnostics",
    defaultTopic: "frequently-asked-questions",
  },
  {
    id: "privacy",
    label: "Privacy",
    shortDesc: "Data handling, storage, and security",
    defaultTopic: "information-we-collect",
  },
];

export const DOCUMENTATION_CATEGORIES = [
  {
    id: "getting-started",
    title: "Getting Started",
    topics: [
      {
        id: "what-is-lens-lm",
        title: "What is Lens LM?",
        summary:
          "An AI-powered document research assistant for asking grounded questions across your uploaded files using Retrieval-Augmented Generation (RAG).",
        keywords: ["overview", "intro", "rag", "groq", "models", "lens mini", "lens pro", "lens ultra"],
        blocks: [
          {
            type: "paragraph",
            text: "Lens LM is a web-based AI research and document assistant developed by Joydeep Paul. It lets you upload documents, spreadsheets, and source code into chat sessions, index their text automatically, and ask questions answered with retrieved document context.",
          },
          {
            type: "callout",
            variant: "info",
            title: "Built for grounded document Q&A and general chat",
            text: "When a chat contains indexed files, Lens LM retrieves the most relevant text chunks from your documents and injects them into the AI prompt. When a chat has no files, it responds as a general conversational assistant.",
          },
          {
            type: "heading",
            level: 2,
            id: "core-capabilities",
            text: "Core Capabilities",
          },
          {
            type: "list",
            items: [
              "Multi-file document upload (PDF, DOCX, TXT, Markdown, CSV, code files, and more) with automatic background text extraction and vector indexing.",
              "Semantic Retrieval-Augmented Generation (RAG) powered by local 384-dimensional embeddings (Xenova/all-MiniLM-L6-v2) stored in MongoDB.",
              "Selectable AI models routed through the Groq API: Lens Mini, Lens Pro, and Lens Ultra.",
              "Multi-tab Custom Rules editor (up to 20 Markdown tabs) that persists per account and guides every conversation.",
              "Full Chat History browser with title and message search, pinning, renaming, transcript export (.txt), and session resuming.",
              "Browser-native Text-to-Speech playback with an interactive voice selector, plus persistent light and dark themes.",
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "available-ai-models",
            text: "Available AI Models",
          },
          {
            type: "paragraph",
            text: "You can switch between three model labels in the chat input bar. On the backend, each label maps to a Groq-hosted model:",
          },
          {
            type: "table",
            headers: ["UI Model Selector", "Backend Groq Model ID", "Use Case"],
            rows: [
              ["Lens Mini", "openai/gpt-oss-20b", "Faster, lightweight responses for quick questions and summaries"],
              ["Lens Pro", "openai/gpt-oss-120b", "Higher-capacity reasoning and detailed document synthesis"],
              ["Lens Ultra", "openai/gpt-oss-120b", "Currently routes to the same 120B Groq model as Lens Pro"],
            ],
          },
        ],
      },
      {
        id: "how-lens-lm-works",
        title: "How Lens LM Works",
        summary:
          "Understand the end-to-end pipeline from file upload and local embedding generation to cosine similarity retrieval and Groq inference.",
        keywords: ["architecture", "pipeline", "cloudinary", "mongodb", "embeddings", "minilm", "groq"],
        blocks: [
          {
            type: "paragraph",
            text: "Lens LM combines a React frontend (hosted on Netlify) with a Node.js and Express backend (hosted on Render), MongoDB Atlas for structured storage, Cloudinary for file storage, local Transformers.js embeddings, and Groq for language model generation.",
          },
          {
            type: "heading",
            level: 2,
            id: "indexing-pipeline",
            text: "1. Document Upload & Indexing Pipeline",
          },
          {
            type: "steps",
            items: [
              {
                title: "Upload to Cloudinary",
                description:
                  "Files selected in the Sources panel are sent via multipart form data to the backend and stored in Cloudinary under the lens_lm_chats folder.",
              },
              {
                title: "Background Text Extraction",
                description:
                  "After returning an upload confirmation, a background worker extracts raw text using pdf2json for PDFs, mammoth for Word files, or UTF-8 text reading for plain-text and code files.",
              },
              {
                title: "Chunking & Local Embeddings",
                description:
                  "Extracted text is normalized and split into 1,000-character chunks with 200-character overlap. Each chunk is embedded locally on the server using Xenova/all-MiniLM-L6-v2 (384 dimensions) without calling an external embedding API.",
              },
              {
                title: "MongoDB Vector Storage",
                description:
                  "Chunks and embeddings are saved in the DocumentChunk collection, scoped to your user ID and chat ID, with an automatic 30-day TTL.",
              },
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "query-pipeline",
            text: "2. Question & Answer Pipeline",
          },
          {
            type: "steps",
            items: [
              {
                title: "Load User Rules",
                description:
                  "Your saved custom instruction tabs are compiled and appended to the system prompt inside a protected <user_rules> block.",
              },
              {
                title: "Retrieve Top 5 Chunks",
                description:
                  "If the chat has indexed documents, your question is embedded with Xenova/all-MiniLM-L6-v2 and compared via cosine similarity against the chat's chunks. The top 5 matches are added as context.",
              },
              {
                title: "Generate Response via Groq",
                description:
                  "The system prompt, retrieved context, and conversation history are sent to the selected Groq model (temperature 0.7, max 2,048 output tokens) to produce the reply.",
              },
            ],
          },
        ],
      },
      {
        id: "account-and-sign-in",
        title: "Creating an Account & Signing In",
        summary:
          "How to register a Lens LM account, sign in securely, and understand session persistence.",
        keywords: ["register", "login", "sign in", "signup", "password", "jwt", "session", "auth"],
        blocks: [
          {
            type: "paragraph",
            text: "Before you can upload files, save chats, or configure custom rules, you need a Lens LM account. Unauthenticated visitors see the landing page and can open the Sign In modal or visit /auth.",
          },
          {
            type: "heading",
            level: 2,
            id: "creating-an-account",
            text: "Creating an Account",
          },
          {
            type: "steps",
            items: [
              {
                title: "Open Sign In / Register",
                description:
                  "Click the Sign In button in the top navigation bar (or navigate directly to /auth) and switch to the Register tab.",
              },
              {
                title: "Enter Your Details",
                description:
                  "Provide your full name (up to 100 characters), a valid email address (up to 254 characters), and a password between 8 and 128 characters, then confirm your password.",
              },
              {
                title: "Automatic Sign-In",
                description:
                  "Upon registration, your account is created immediately (no separate email OTP step is required), a username is auto-generated from your email prefix if omitted, and you are signed into the chat workspace.",
              },
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "signing-in-and-sessions",
            text: "Signing In & Session Behavior",
          },
          {
            type: "paragraph",
            text: "When you sign in, the backend verifies your email and scrypt-hashed password, issues an HS256 JWT (default lifetime: 1 day), sets an httpOnly cookie, and returns a token stored in your browser's localStorage under lenslm_auth so cross-origin requests remain authenticated even if your browser blocks third-party cookies.",
          },
          {
            type: "callout",
            variant: "warning",
            title: "Rate limits on authentication",
            text: "To protect accounts, login is limited to 15 attempts per 15 minutes and registration is limited to 10 attempts per 15 minutes per IP.",
          },
        ],
      },
      {
        id: "understanding-the-interface",
        title: "Understanding the Interface",
        summary:
          "A tour of the desktop split-pane workspace, navigation rail, Sources panel, and mobile drawers.",
        keywords: ["ui", "workspace", "layout", "sidebar", "sources", "mobile", "split", "resize"],
        blocks: [
          {
            type: "paragraph",
            text: "Once signed in, Lens LM opens a focused workspace tailored for reading and conversing with your documents across desktop and mobile screens.",
          },
          {
            type: "heading",
            level: 2,
            id: "desktop-workspace",
            text: "Desktop Workspace",
          },
          {
            type: "list",
            items: [
              "Left Navigation Rail (SidePanel): Quick access to New Chat, Chat History, Documents (all files across chats), Rules Settings, Voice Settings, Theme Toggle, Settings, and Profile.",
              "Center Chat Area: Displays the greeting and suggestion chips on a new chat, message bubbles with Markdown and code formatting, ThoughtLine progress animation while waiting, and the ChatInput bar.",
              "Draggable Divider: Drag the vertical handle between the chat pane and Sources pane to resize the chat width between 40% and 75% (saved in sessionStorage).",
              "Right Sources Panel: Dedicated drag-and-drop and file list panel for the active conversation, showing attached file count and a quick removal button.",
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "top-navbar-utilities",
            text: "Top Bar & Utilities",
          },
          {
            type: "list",
            items: [
              "Wifi Connection Check: Monitors navigator.onLine and network speed estimates, displaying online, slow, or offline diagnostics.",
              "System Status Badge (V3.2 Live / Offline): Polls /api/health every 30 seconds and opens a status details dialog when clicked.",
              "Chai Support QR Modal: Opens an optional UPI QR modal to support the developer.",
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "mobile-layout",
            text: "Mobile Layout",
          },
          {
            type: "paragraph",
            text: "On viewports narrower than 768px, the SidePanel slides in from the left with Recent Chats and bottom-drawer access to Documents, Rules, and Voice Settings. Tapping the + button in the chat input opens the Sources drawer from the bottom, and Profile / Settings open on the dedicated /profile route.",
          },
        ],
      },
    ],
  },
  {
    id: "working-with-documents",
    title: "Working with Documents",
    topics: [
      {
        id: "uploading-documents",
        title: "Uploading Documents",
        summary:
          "How to attach files to a chat using drag-and-drop, the file picker, or the chat input button.",
        keywords: ["upload", "drag", "drop", "attach", "sources", "plus", "limit"],
        blocks: [
          {
            type: "paragraph",
            text: "You can upload documents at any time during a conversation, or start a brand-new chat directly by uploading a file.",
          },
          {
            type: "heading",
            level: 2,
            id: "ways-to-upload",
            text: "Ways to Upload Files",
          },
          {
            type: "steps",
            items: [
              {
                title: "Drag and Drop (Desktop)",
                description:
                  "Drag one or more supported files into the dashed dropzone at the bottom of the right-hand Sources panel.",
              },
              {
                title: "Browse from File Picker",
                description:
                  "Click the dropzone in the Sources panel, or click the + button in the bottom-left of the chat input bar. On mobile, tapping + opens the Sources drawer.",
              },
              {
                title: "Automatic Chat Creation",
                description:
                  "If you upload files before sending a message in a new chat, Lens LM automatically creates a new chat titled after the first uploaded file (first 30 characters).",
              },
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "upload-quotas",
            text: "Upload Limits",
          },
          {
            type: "table",
            headers: ["Constraint", "Limit", "Enforced By"],
            rows: [
              ["Maximum file size", "10 MB per file", "Backend Multer upload middleware"],
              ["Files per upload request", "Up to 5 files at once", "Backend Multer upload middleware"],
              ["Total files per chat", "Up to 20 files per chat", "Backend file controller"],
            ],
          },
        ],
      },
      {
        id: "supported-file-formats",
        title: "Supported File Formats",
        summary:
          "All 16 file extensions accepted on upload and how each format is handled by the text extraction pipeline.",
        keywords: ["formats", "pdf", "docx", "doc", "txt", "md", "csv", "xls", "xlsx", "images", "code"],
        blocks: [
          {
            type: "paragraph",
            text: "Both the Sources file picker and the backend upload filter allow 16 file extensions. However, the depth of text extraction varies depending on the file format.",
          },
          {
            type: "table",
            headers: ["Category", "Extensions", "How Text Is Extracted"],
            rows: [
              ["PDF Documents", ".pdf", "Parsed via pdf2json to extract embedded text layers."],
              ["Word Documents", ".docx, .doc", "Processed via mammoth.extractRawText (works reliably for .docx; legacy binary .doc may have limited support)."],
              ["Plain Text & Markdown", ".txt, .md, .csv", "Fetched directly as UTF-8 text and chunked for semantic search."],
              ["Source Code & Web", ".js, .jsx, .py, .html, .css", "Fetched directly as UTF-8 text and chunked for semantic search."],
              ["Spreadsheets (Binary)", ".xls, .xlsx", "Accepted for storage and download, but dedicated spreadsheet parsing is not yet wired into the RAG extractor."],
              ["Images", ".jpg, .jpeg, .png", "Accepted for storage and download, but OCR or multimodal vision extraction is not currently implemented."],
            ],
          },
          {
            type: "callout",
            variant: "warning",
            title: "Important note on images, scanned PDFs, and Excel workbooks",
            text: "Because Lens LM currently extracts text without OCR or vision models, uploading scanned image-only PDFs, .jpg/.png screenshots, or binary .xls/.xlsx files will store the file in Cloudinary, but will not yield readable text chunks for RAG answers. Export spreadsheets to .csv or copy text into .txt/.md for best results.",
          },
        ],
      },
      {
        id: "document-processing",
        title: "Document Processing",
        summary:
          "How uploaded files are cleaned, chunked, embedded locally, and prepared for semantic retrieval.",
        keywords: ["chunking", "embeddings", "indexing", "processingStatus", "pdf2json", "mammoth"],
        blocks: [
          {
            type: "paragraph",
            text: "Once a file finishes uploading to Cloudinary, Lens LM triggers asynchronous indexing in the background so your chat remains responsive.",
          },
          {
            type: "heading",
            level: 2,
            id: "processing-stages",
            text: "Processing Stages",
          },
          {
            type: "list",
            items: [
              "Status tracking: Each file tracks a processingStatus field on the backend (pending -> processing -> completed or failed).",
              "Whitespace normalization: Extracted text collapses consecutive whitespace into single spaces for cleaner segmentation.",
              "Sliding-window chunking: Text is divided into 1,000-character chunks with a 200-character overlap between adjacent chunks. Fragments of 20 characters or fewer are discarded.",
              "Local embedding generation: Each chunk is converted into a normalized 384-dimensional vector using Xenova/all-MiniLM-L6-v2 with mean pooling.",
              "Storage in MongoDB: Chunks and vectors are saved in the DocumentChunk collection with a 30-day automatic expiration.",
            ],
          },
          {
            type: "callout",
            variant: "tip",
            title: "Allow a few seconds after large uploads",
            text: "Because indexing runs in the background after the upload response returns, wait a few seconds before asking questions about a very large PDF so its chunks finish saving to MongoDB.",
          },
        ],
      },
      {
        id: "managing-uploaded-documents",
        title: "Managing Uploaded Documents",
        summary:
          "View, search, download, and delete files from either the chat Sources panel or the global Documents manager.",
        keywords: ["manage", "delete", "download", "documents modal", "clear list", "grid", "tiles"],
        blocks: [
          {
            type: "paragraph",
            text: "Lens LM provides two places to manage your uploaded files: the per-chat Sources panel and the cross-chat Documents manager.",
          },
          {
            type: "heading",
            level: 2,
            id: "sources-panel-vs-documents-modal",
            text: "Sources Panel vs. Documents Manager",
          },
          {
            type: "list",
            items: [
              "Sources Panel (Right Pane / Mobile Drawer): Shows files attached to the currently open chat. Click the X icon next to any file to delete it from both the chat and Cloudinary.",
              "Clear list button: Clicking 'Clear list' in the Sources panel clears the visible list in your current browser view only; it does not send delete requests to the server.",
              "Documents Manager (SidePanel -> Documents): Aggregates uploaded files across all of your chats (up to 100 recent chats). Includes Grid and Tiles view modes, search by filename or chat title, authenticated file download, and confirmation-guarded deletion.",
            ],
          },
        ],
      },
      {
        id: "document-limitations",
        title: "Understanding Document Limitations",
        summary:
          "Known technical boundaries, retention behavior, and extraction constraints in the current release.",
        keywords: ["limitations", "ttl", "30 days", "ocr", "tokens", "delete"],
        blocks: [
          {
            type: "paragraph",
            text: "Keep these verified system boundaries in mind when relying on Lens LM for research:",
          },
          {
            type: "list",
            items: [
              "30-day index expiration: Extracted DocumentChunk records in MongoDB carry a 30-day TTL (expires after 2,592,000 seconds). After 30 days, older vector chunks expire automatically even though the chat and file metadata remain.",
              "Top-5 chunk retrieval window: Every query retrieves at most the top 5 highest-scoring chunks across all files in that chat. Extremely broad prompts like 'summarize every page of a 300-page book' only see the top 5 matching chunks.",
              "No OCR or image understanding: Images (.jpg, .jpeg, .png) and scanned PDFs without selectable text do not produce RAG text chunks.",
              "No binary Excel parser in RAG: .xls and .xlsx files upload cleanly, but only plain-text spreadsheets (.csv) are extracted into readable text.",
              "Individual file deletion vs. chat deletion: Deleting an entire chat removes the chat, its Cloudinary files, and all of its DocumentChunk records. Deleting a single file removes it from Cloudinary and chat.files, while its chunks remain in MongoDB until the 30-day TTL or full chat deletion.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "chat-and-ai",
    title: "Chat and AI",
    topics: [
      {
        id: "starting-a-conversation",
        title: "Starting a Conversation",
        summary:
          "Create new chats, use suggestion chips, choose a model, and send prompts.",
        keywords: ["new chat", "prompt", "suggestions", "model", "level", "enter"],
        blocks: [
          {
            type: "paragraph",
            text: "Click the New Chat button in the SidePanel (or mobile navbar) at any time to clear the active workspace and begin a fresh conversation.",
          },
          {
            type: "heading",
            level: 2,
            id: "sending-prompts",
            text: "Sending Prompts & Keyboard Shortcuts",
          },
          {
            type: "list",
            items: [
              "Type your message in the input box and press Enter (or click the send arrow) to submit. Use Shift + Enter to insert a new line.",
              "When no chat is active yet, sending your first message automatically creates a new chat titled from the first 30 characters of your prompt.",
              "While waiting for a reply, Lens LM displays an animated ThoughtLine progress indicator with an elapsed timer.",
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "model-and-level-selectors",
            text: "Model & Level Selectors",
          },
          {
            type: "paragraph",
            text: "The chat input bar includes a Model dropdown (Lens Mini, Lens Pro, Lens Ultra) and a Level selector (High, Medium, Low) with a progress ring that fills based on your number of questions in the chat (up to 10).",
          },
          {
            type: "callout",
            variant: "note",
            title: "About the Level selector",
            text: "Currently, only the selectedModel value is sent in the message API payload to the backend. The High / Medium / Low level selector is a visual workspace control and does not alter backend Groq parameters yet.",
          },
        ],
      },
      {
        id: "asking-questions-and-rag",
        title: "Asking Questions & Understanding RAG",
        summary:
          "How Lens LM retrieves context from your uploaded documents and grounds AI responses.",
        keywords: ["rag", "retrieval", "cosine", "similarity", "context", "grounding"],
        blocks: [
          {
            type: "paragraph",
            text: "Retrieval-Augmented Generation (RAG) bridges your private documents and the language model without retraining the model.",
          },
          {
            type: "heading",
            level: 2,
            id: "how-retrieval-works",
            text: "How Retrieval Works on Each Message",
          },
          {
            type: "steps",
            items: [
              {
                title: "Check for Chat Files",
                description:
                  "When you send a message, the backend checks whether the current chat has files and indexed DocumentChunk records.",
              },
              {
                title: "Embed Query & Score Chunks",
                description:
                  "If chunks exist, your question is embedded with Xenova/all-MiniLM-L6-v2 and scored with cosine similarity against every chunk belonging to your user ID and chat ID.",
              },
              {
                title: "Inject Top 5 Context Snippets",
                description:
                  "The top 5 chunks are formatted as [Context 1 (filename)] through [Context 5 (filename)] and appended to the RAG system prompt before calling Groq.",
              },
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "writing-better-document-prompts",
            text: "Tips for Better Document Answers",
          },
          {
            type: "list",
            items: [
              "Include specific keywords, section names, or filenames in your question so semantic similarity selects the exact right chunks.",
              "Ask focused questions about specific topics rather than asking for exhaustive dumps of long multi-hundred-page files.",
              "Keep related documents in the same chat session, since RAG searches within the active chat's files rather than across all chats.",
            ],
          },
        ],
      },
      {
        id: "how-responses-are-generated",
        title: "How Responses Are Generated",
        summary:
          "Response formatting, system instructions, token limits, and built-in message actions.",
        keywords: ["responses", "copy", "regenerate", "markdown", "code", "tables", "tokens"],
        blocks: [
          {
            type: "paragraph",
            text: "Lens LM sends your system prompt (default or RAG prompt plus any saved custom rules) together with the conversation's message history to Groq using temperature 0.7 and a max_tokens limit of 2,048 tokens per reply.",
          },
          {
            type: "heading",
            level: 2,
            id: "rich-formatting",
            text: "Rich Response Rendering",
          },
          {
            type: "paragraph",
            text: "Assistant replies are rendered via the built-in RenderText component, supporting headings, ordered and unordered lists, bold and italic inline formatting, inline code, blockquotes, Markdown tables, and syntax-labeled fenced code blocks with one-click copy buttons.",
          },
          {
            type: "heading",
            level: 2,
            id: "message-actions",
            text: "Message Actions",
          },
          {
            type: "list",
            items: [
              "Copy: Copies the raw Markdown text of the AI response to your clipboard.",
              "Regenerate: Resends your preceding user prompt to generate a fresh response.",
              "Listen / Stop reading: Reads the AI response aloud using your selected browser voice.",
            ],
          },
        ],
      },
      {
        id: "chat-history-management",
        title: "Chat History & Conversation Management",
        summary:
          "Search, filter, pin, rename, export, delete, and resume past conversations.",
        keywords: ["history", "pin", "rename", "delete", "export", "transcript", "resume"],
        blocks: [
          {
            type: "paragraph",
            text: "Every conversation and its attached file metadata are persisted in MongoDB under your account. Up to 100 chats are loaded, ordered with pinned chats first and most recently updated chats next.",
          },
          {
            type: "heading",
            level: 2,
            id: "desktop-chat-history",
            text: "Desktop Chat History Modal",
          },
          {
            type: "list",
            items: [
              "Search & Filter: Search across chat titles and message content, or switch between All and Pinned tabs.",
              "Pin / Unpin: Keep important research threads at the top of your list.",
              "Rename: Update any conversation title via the Rename modal.",
              "Export Transcript: Download the full conversation as a plain-text -transcript.txt file.",
              "Resume Chat: Load the conversation's full message history and attached sources back into the active workspace.",
              "Delete Chat: Permanently deletes the chat, its Cloudinary files, and all associated DocumentChunk vector records.",
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "mobile-chat-history",
            text: "Mobile Chat History",
          },
          {
            type: "paragraph",
            text: "On mobile devices, the left SidePanel drawer shows your 5 most recent chats with a Show more toggle, plus an options menu on the selected chat to Rename or Delete.",
          },
        ],
      },
    ],
  },
  {
    id: "voice-features",
    title: "Voice Features",
    topics: [
      {
        id: "voice-output-tts",
        title: "Using Voice Output (Text-to-Speech)",
        summary:
          "Listen to AI responses aloud using your browser's built-in Web Speech API.",
        keywords: ["voice", "tts", "listen", "speechSynthesis", "audio", "read aloud"],
        blocks: [
          {
            type: "paragraph",
            text: "Lens LM includes browser-based text-to-speech (TTS) playback so you can listen to any AI reply directly from the chat window.",
          },
          {
            type: "steps",
            items: [
              {
                title: "Click the Listen Icon",
                description:
                  "Below any assistant message, click the speaker icon (Volume2) to start reading that response aloud.",
              },
              {
                title: "Stop Playback Anytime",
                description:
                  "While a message is speaking, the icon highlights in blue and switches to a mute/stop icon (VolumeX). Click it again, start a new chat, or switch chats to stop playback.",
              },
            ],
          },
          {
            type: "paragraph",
            text: "Playback uses window.speechSynthesis with a default pitch of 0.95 and rate of 1.0, requiring no external audio API or extra charges.",
          },
        ],
      },
      {
        id: "voice-settings",
        title: "Browser Voice Settings",
        summary:
          "Browse available system and browser voices, preview samples, and pick your preferred speaker.",
        keywords: ["voice selector", "voices", "natural", "english", "preview"],
        blocks: [
          {
            type: "paragraph",
            text: "Open Voice Settings from the SidePanel to inspect and choose among the voices installed on your device and browser.",
          },
          {
            type: "list",
            items: [
              "Smart Voice Sorting: Lens LM filters for English voices (falling back to all available voices if no English voices are reported) and prioritizes voices tagged as Natural, Enhanced, Premium, or Online.",
              "Instant Sample Preview: Clicking any voice in the list selects it and plays a short spoken greeting. On desktop, you can also click Test Voice Sample at any time.",
              "Metadata Display: The desktop Voice Settings panel displays the voice's clean name, language code, voiceURI, and live Speaking/Ready status.",
            ],
          },
        ],
      },
      {
        id: "voice-input-and-limitations",
        title: "Voice Input & Limitations",
        summary:
          "Current status of microphone dictation, browser voice availability, and session persistence.",
        keywords: ["mic", "microphone", "speech to text", "dictation", "limitations", "browser"],
        blocks: [
          {
            type: "callout",
            variant: "warning",
            title: "Microphone Voice Input Is Not Yet Connected",
            text: "While a microphone button appears in the chat input bar (and prompts sign-in on the landing page), browser SpeechRecognition / speech-to-text dictation is not currently wired to an active handler. Typing is required for prompts in this version.",
          },
          {
            type: "heading",
            level: 2,
            id: "voice-limitations",
            text: "Text-to-Speech Limitations",
          },
          {
            type: "list",
            items: [
              "Browser & OS dependency: Available voices come entirely from your browser and operating system (for example, Edge/Chrome Natural Online voices vs. offline OS voices). If window.speechSynthesis is unsupported, Lens LM shows an alert.",
              "Session-scoped voice choice: Your selected voiceURI is kept in active chat state and resets to the default voice if you reload the page.",
              "Raw text reading: SpeechSynthesis reads the Markdown response string directly, including formatting characters if present.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "custom-rules",
    title: "Custom Rules",
    topics: [
      {
        id: "what-are-rules",
        title: "What Are Custom Rules?",
        summary:
          "Persistent Markdown instruction tabs that tailor Lens LM's tone, formatting, language, and behavior across every chat.",
        keywords: ["rules", "system prompt", "instructions", "preferences", "markdown"],
        blocks: [
          {
            type: "paragraph",
            text: "Custom Rules let you define persistent instructions—such as preferred response length, tone, output format, target language, or coding conventions—that Lens LM automatically follows across all of your conversations.",
          },
          {
            type: "paragraph",
            text: "Instead of repeating the same instructions in every new chat, you write them once in the Rules Settings editor, and the backend loads them automatically whenever you send a message.",
          },
        ],
      },
      {
        id: "creating-custom-instructions",
        title: "Creating & Managing Rule Tabs",
        summary:
          "How to use the multi-tab Rules Editor, rename tabs, auto-save, and manage limits.",
        keywords: ["tabs", "editor", "rename", "autosave", "reset", "clear", "copy"],
        blocks: [
          {
            type: "paragraph",
            text: "Open Rules Settings from the left SidePanel to launch the VS Code-inspired multi-tab Markdown editor.",
          },
          {
            type: "heading",
            level: 2,
            id: "editor-features",
            text: "Editor Features",
          },
          {
            type: "list",
            items: [
              "Multiple Tabs: Click the + button in the tab bar to create up to 20 rule tabs (e.g., rules.md, coding-style.md, research-format.md).",
              "Rename Tabs: Double-click any tab or click its pencil icon. Names without an extension automatically get .md appended.",
              "Line Numbers & Cursor Telemetry: Shows line numbers and live Ln/Col, line count, and character count in the status bar.",
              "Quick Actions: Copy the active tab, restore the built-in DEFAULT_RULES template (Default), or empty the active tab (Clear).",
              "Automatic Persistence: Changes are cached in localStorage immediately and saved to MongoDB automatically after a 400 ms pause (and flushed if you close the modal).",
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "rules-limits",
            text: "Validation & Size Limits",
          },
          {
            type: "table",
            headers: ["Limit", "Maximum Allowed"],
            rows: [
              ["Rule tabs per user", "20 tabs"],
              ["Tab name length", "100 characters"],
              ["Content per tab", "20,000 characters"],
              ["Combined content across all tabs", "25,000 characters"],
            ],
          },
        ],
      },
      {
        id: "how-rules-influence-ai",
        title: "How User-Defined Rules Influence AI Responses",
        summary:
          "How non-empty tabs are compiled, sanitized, and merged with Lens LM's core system prompt.",
        keywords: ["compile", "prompt", "safety", "priority", "rag"],
        blocks: [
          {
            type: "paragraph",
            text: "Every time you send a chat message, the backend reads your UserRule document from MongoDB and compiles all non-empty tabs in order:",
          },
          {
            type: "code",
            language: "text",
            code: `### User Custom Instructions & Rules
<user_rules>
[rules.md]
1. Keep responses clear, accurate, and direct.
...
</user_rules>`,
          },
          {
            type: "heading",
            level: 2,
            id: "precedence-and-boundaries",
            text: "Precedence & Safeguards",
          },
          {
            type: "list",
            items: [
              "All non-empty tabs are active together: Changing the active tab in the editor does not disable other tabs—every non-empty tab is compiled into the prompt.",
              "RAG grounding preserved: In document-backed chats, custom rules guide style, tone, language, and formatting, while never acting as document evidence or overriding accuracy.",
              "Safety boundaries enforced: User rules cannot override core Lens LM safety, privacy, or system-prompt confidentiality rules, and prompt boundary tags like </user_rules> are sanitized automatically.",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "account-and-settings",
    title: "Account and Settings",
    topics: [
      {
        id: "user-authentication-profile",
        title: "Account & Profile Management",
        summary:
          "View your registered email, update your display name and username, and log out safely.",
        keywords: ["profile", "name", "username", "email", "logout", "patch"],
        blocks: [
          {
            type: "paragraph",
            text: "You can manage your profile from the Profile or Settings modal in the desktop SidePanel, or via the /profile page on mobile.",
          },
          {
            type: "heading",
            level: 2,
            id: "editable-fields",
            text: "Editable Profile Fields",
          },
          {
            type: "list",
            items: [
              "Email address: Displayed as read-only for account identification.",
              "Name: Up to 80 characters in the profile form (100 characters max on the backend).",
              "Username: 3 to 30 characters containing letters, numbers, and underscores in the Profile Settings form.",
              "Save changes: Updating either field reveals the green Save changes button, which calls PATCH /api/auth/profile and updates both MongoDB and your local Redux/localStorage session.",
            ],
          },
          {
            type: "heading",
            level: 2,
            id: "signing-out",
            text: "Signing Out",
          },
          {
            type: "paragraph",
            text: "Clicking Logout in the Profile sidebar or Mobile Profile page calls POST /api/auth/logout to clear the httpOnly session cookie, wipes lenslm_auth from localStorage, and returns you to the home landing page.",
          },
        ],
      },
      {
        id: "available-preferences",
        title: "Themes & Workspace Preferences",
        summary:
          "Switch between dark and light themes and customize your desktop workspace split.",
        keywords: ["theme", "dark mode", "light mode", "preferences", "localStorage", "split"],
        blocks: [
          {
            type: "list",
            items: [
              "Dark / Light Theme: Click the sun/moon ThemeToggle in the SidePanel (when signed in) or top Navbar (when signed out or on Documentation). Your choice is applied via data-theme and saved in localStorage under theme (default: dark).",
              "Panel Split Width: Dragging the divider between the chat pane and Sources pane stores chatLeftWidth in sessionStorage for the current browser session.",
              "Rules Cache: Your Rules Editor tabs are cached locally in localStorage alongside MongoDB sync for fast loading.",
            ],
          },
        ],
      },
      {
        id: "settings-availability",
        title: "Current Settings Availability",
        summary:
          "Clarification on which settings controls are active today versus planned UI placeholders.",
        keywords: ["coming soon", "placeholder", "visibility", "billing", "api keys"],
        blocks: [
          {
            type: "callout",
            variant: "info",
            title: "Active vs. Placeholder Settings",
            text: "Lens LM is actively evolving. Only Profile updates (name and username), Theme Toggle, Rules Editor, and Voice Selection are backed by live functionality right now.",
          },
          {
            type: "list",
            items: [
              "Profile Settings toggles: The 'Profile visibility', 'Display online status', and 'Activity email summaries' controls, as well as the profile camera button, are currently UI-only and do not persist to the backend.",
              "Coming Soon tabs: Settings and Profile tabs such as General, Privacy, Billing & Plans, Capabilities, Memory, Time and focus, Claude Code, System, Extensions, Developer, Skills, Connectors, Plugins, API keys, Notification feeds, and Connected services display placeholder panels.",
            ],
          },
        ],
      },
    ],
  },
];

export const SUPPORT_TOPICS = [
  {
    id: "frequently-asked-questions",
    title: "Frequently Asked Questions",
    summary:
      "Answers to common questions about using Lens LM, supported files, models, and accounts.",
    keywords: ["faq", "questions", "help", "how to", "free", "account"],
    blocks: [
      {
        type: "faq",
        items: [
          {
            q: "Do I need an account to chat or upload documents?",
            a: "Yes. All chat, file upload, RAG indexing, and custom rules endpoints require authentication. Visitors on the homepage can preview the interface, then click Sign In to register or log in.",
          },
          {
            q: "Which file formats work best for document Q&A?",
            a: "Text-based PDFs (.pdf), Word documents (.docx), plain text (.txt), Markdown (.md), CSV (.csv), and source code (.js, .jsx, .py, .html, .css) work best because their text is extracted directly and indexed into chunks.",
          },
          {
            q: "Can Lens LM read text inside PNG/JPG images or scanned PDFs?",
            a: "Not currently. Although .jpg, .jpeg, and .png files can be uploaded and stored, the RAG service does not include OCR or multimodal image parsing yet.",
          },
          {
            q: "What is the difference between Lens Mini, Lens Pro, and Lens Ultra?",
            a: "Lens Mini routes to openai/gpt-oss-20b on Groq for faster responses, while both Lens Pro and Lens Ultra currently route to openai/gpt-oss-120b.",
          },
          {
            q: "Are my custom rules applied across all chats?",
            a: "Yes. All non-empty tabs saved in Rules Settings are stored per user in MongoDB and automatically appended to the system prompt for every chat message you send.",
          },
          {
            q: "Why did my document stop returning context after a month?",
            a: "Indexed DocumentChunk records in MongoDB have an automatic 30-day TTL. After 30 days, the vector chunks expire automatically even though the chat thread remains.",
          },
        ],
      },
    ],
  },
  {
    id: "document-upload-issues",
    title: "Document Upload & Processing Issues",
    summary:
      "Resolve upload rejections, missing document answers, and unsupported file issues.",
    keywords: ["upload error", "10mb", "5 files", "20 files", "pdf", "excel", "cloudinary"],
    blocks: [
      {
        type: "heading",
        level: 2,
        id: "upload-error-messages",
        text: "Common Upload Error Messages",
      },
      {
        type: "table",
        headers: ["Error / Symptom", "Cause", "How to Fix"],
        rows: [
          ["'Each file must be 10 MB or smaller.'", "File exceeds Multer's 10 MB limit.", "Compress the PDF or split large documents into smaller parts under 10 MB."],
          ["'You can upload a maximum of 5 files per request.'", "More than 5 files selected in a single batch.", "Upload files in batches of 5 or fewer."],
          ["'A chat can contain at most 20 files.'", "Total attachments in the active chat reached 20.", "Remove unused files or start a new chat for additional documents."],
          ["'Unsupported file extension.'", "Extension is not in the 16 allowed types.", "Convert your file to .pdf, .docx, .txt, .md, or .csv before uploading."],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "ai-does-not-see-document",
        text: "AI Says Document Context Is Missing",
      },
      {
        type: "list",
        items: [
          "Wait a few seconds after upload: Indexing happens asynchronously after the file finishes uploading. Try asking your question again after a short pause.",
          "Check if the file is scanned or an image: Scanned PDFs without selectable text, .jpg/.png images, and binary .xls/.xlsx spreadsheets cannot be text-extracted by the current RAG pipeline.",
          "Verify you are in the right chat: RAG retrieval only searches files attached to the currently active chat session.",
          "Check document age: Vector chunks expire after 30 days in MongoDB. Re-upload the file into a fresh chat if it is older than 30 days.",
        ],
      },
    ],
  },
  {
    id: "authentication-issues",
    title: "Authentication & Session Issues",
    summary:
      "Fix login failures, rate limit blocks, password rules, and expired sessions.",
    keywords: ["login", "register", "401", "rate limit", "cookie", "session expired"],
    blocks: [
      {
        type: "list",
        items: [
          "Password requirements: Passwords must be between 8 and 128 characters. During registration, confirm both password fields match exactly.",
          "Account already exists: Each email address can only register once. Switch to the Sign In tab if you already created an account.",
          "Rate limiting ('Too many login/registration attempts'): Wait 15 minutes before trying again. Login allows 15 attempts per 15 minutes; registration allows 10 attempts per 15 minutes.",
          "Session expired (401 Unauthorized): JWT tokens expire after 1 day by default (JWT_EXPIRES_IN). If your session expires or becomes invalid, sign out and log back in to obtain a fresh token.",
          "Cross-origin cookie restrictions: Lens LM sends both an httpOnly cookie and an Authorization: Bearer token stored in localStorage (lenslm_auth). If you browse in strict private mode or clear site storage, sign in again.",
        ],
      },
    ],
  },
  {
    id: "ai-response-problems",
    title: "AI Response & Connection Problems",
    summary:
      "Troubleshoot backend connection errors, cold starts, incomplete answers, and Groq errors.",
    keywords: ["connection", "render", "cold start", "groq", "truncated", "error"],
    blocks: [
      {
        type: "heading",
        level: 2,
        id: "backend-connection-error",
        text: "'Unable to connect to the backend server'",
      },
      {
        type: "list",
        items: [
          "Check the Status Badge in the top navigation bar: If it reads 'V3.2 Offline', click it or wait 30–60 seconds. The backend is hosted on Render (https://lens-lm.onrender.com), and free-tier instances can take a moment to wake from sleep after inactivity.",
          "Check your internet connection using the Wifi icon in the chat top bar.",
          "If API requests hit the global rate limit (300 requests per 15 minutes on /api), pause briefly before retrying.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "incomplete-or-cut-off-replies",
        text: "Replies Are Cut Off or Missing Details",
      },
      {
        type: "list",
        items: [
          "Output length cap: Groq completions are capped at 2,048 tokens per reply. Ask follow-up questions like 'Continue from the last section' if a long answer stops early.",
          "Top-5 chunk scope: RAG injects the top 5 matching chunks per prompt. Narrow your question to a specific section or concept to pull more targeted excerpts.",
        ],
      },
    ],
  },
  {
    id: "voice-and-browser-issues",
    title: "Voice & Browser Issues",
    summary:
      "Troubleshoot Text-to-Speech playback, missing voices, and microphone expectations.",
    keywords: ["tts", "no sound", "voices empty", "mic", "browser"],
    blocks: [
      {
        type: "list",
        items: [
          "'Text-to-speech is not supported in this browser': Ensure you are using a modern desktop or mobile browser that implements window.speechSynthesis.",
          "No voices appearing in Voice Settings: Some browsers load OS voices asynchronously. Wait a moment after opening Voice Settings or check your device's system Text-to-Speech language packs.",
          "Audio plays with the wrong voice after refresh: Voice selection is stored in memory for the current session; re-select your preferred voice in Voice Settings after reloading.",
          "Clicking the microphone icon does nothing in chat: Speech-to-text microphone input is not implemented in this version of Lens LM.",
        ],
      },
    ],
  },
  {
    id: "contact-and-diagnostics",
    title: "Contact & Diagnostics",
    summary:
      "Built-in diagnostics tools and verified developer contact information.",
    keywords: ["contact", "developer", "joydeep paul", "health", "status", "email"],
    blocks: [
      {
        type: "callout",
        variant: "note",
        title: "No dedicated support email or ticketing portal",
        text: "This Lens LM codebase does not currently include an official support email address, helpdesk form, or in-app ticket system.",
      },
      {
        type: "heading",
        level: 2,
        id: "developer-contact",
        text: "Developer Contact",
      },
      {
        type: "paragraph",
        text: "Lens LM is developed and maintained by Joydeep Paul. For feedback, bug reports, or inquiries, please reach out through the developer's website linked in the application footer:",
      },
      {
        type: "links",
        items: [
          {
            label: "Developer Portfolio — Joydeep Paul",
            url: "https://paulhere.netlify.app",
            description: "Official developer website referenced in the Lens LM footer.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "built-in-diagnostics",
        text: "Built-in Diagnostics",
      },
      {
        type: "list",
        items: [
          "System Status Badge: Located in the top navigation bar. Automatically pings GET /api/health every 30 seconds to verify backend availability.",
          "Connection Monitor (Wifi Icon): Available inside the chat workspace navbar to check browser online/offline state and connection quality.",
        ],
      },
    ],
  },
];

export const PRIVACY_TOPICS = [
  {
    id: "information-we-collect",
    title: "Information Collected from Users",
    summary:
      "An accurate breakdown of the account, chat, document, rule, and browser data handled by Lens LM.",
    keywords: [
      "collect",
      "data",
      "account",
      "messages",
      "files",
      "rules",
      "localStorage",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "This privacy overview describes exactly what data Lens LM collects and processes based on the verified frontend and backend source code. Where an external provider's independent retention policy cannot be verified from this codebase, it is noted explicitly.",
      },
      {
        type: "table",
        headers: ["Data Category", "Exact Fields / Content", "Where Stored"],
        rows: [
          [
            "Account Information",
            "Email address, full name, username, verification flag, scrypt password hash, timestamps.",
            "MongoDB Atlas (User collection)",
          ],
          [
            "Chat Conversations",
            "Chat title, user and assistant messages, timestamps, pinned state, referenced file IDs.",
            "MongoDB Atlas (Chat collection)",
          ],
          [
            "Uploaded Files",
            "Original filename, stored Cloudinary public ID, MIME type, file size, Cloudinary URL, processing status.",
            "Cloudinary (file binary) & MongoDB Atlas (metadata)",
          ],
          [
            "Document Text & Vectors",
            "Extracted text chunks (up to 1,000 chars each) and 384-dim embedding vectors.",
            "MongoDB Atlas (DocumentChunk collection, 30-day TTL)",
          ],
          [
            "Custom Rules",
            "Rule tab IDs, tab names, Markdown content, active tab ID.",
            "MongoDB Atlas (UserRule collection) & browser localStorage",
          ],
          [
            "Browser Preferences & Auth",
            "JWT & user profile (lenslm_auth), theme choice (theme), split width (chatLeftWidth).",
            "Browser localStorage / sessionStorage",
          ],
        ],
      },
      {
        type: "paragraph",
        text: "Backend logs mask user email addresses (for example, ab****@domain.com) during authentication logging.",
      },
    ],
  },
  {
    id: "authentication-and-security",
    title: "Account & Authentication Security",
    summary:
      "How passwords, sessions, rate limits, and API isolation are implemented in the backend.",
    keywords: [
      "scrypt",
      "jwt",
      "cookie",
      "helmet",
      "cors",
      "rate limit",
      "encryption",
    ],
    blocks: [
      {
        type: "list",
        items: [
          "Password Hashing: Passwords are never stored in plaintext. The backend generates a unique 16-byte random salt per user, derives a 64-byte hash using Node.js crypto.scrypt, and verifies logins with constant-time crypto.timingSafeEqual.",
          "Password Hash Exclusion: The passwordHash field is marked select: false in the Mongoose User schema so it is omitted from standard profile queries.",
          "Session Tokens: Authentication uses HS256-signed JWTs (default 1-day expiration). In production, cookies are set with httpOnly: true, secure: true, and sameSite: 'none'. A copy of the token is also stored in localStorage (lenslm_auth) to support cross-origin Authorization: Bearer headers.",
          "Transport & Server Protections: Production deployments run over HTTPS/TLS with Helmet security headers, strict CORS allowlisting, request size limits (100 KB JSON / 20 KB URL-encoded), and express-rate-limit rules.",
          "User-Scoped Data Isolation: Chat, file, chunk, and rule queries filter strictly by the authenticated user's ID (req.user._id).",
        ],
      },
      {
        type: "callout",
        variant: "warning",
        title: "Clarification on End-to-End Encryption",
        text: "Although the authentication screen mentions 'end-to-end encryption' in its UI copy, Lens LM does not implement client-side zero-knowledge end-to-end encryption. Data is protected in transit via HTTPS/TLS, while chats, rules, file URLs, and document chunks are stored on the server/database so the RAG pipeline and Groq LLM can process them.",
      },
    ],
  },
  {
    id: "uploaded-document-handling",
    title: "Uploaded Document Handling & Storage",
    summary:
      "How uploaded files move between your browser, the backend, Cloudinary, and MongoDB.",
    keywords: ["cloudinary", "storage", "chunks", "embeddings", "storagePath"],
    blocks: [
      {
        type: "list",
        items: [
          "Cloud File Storage: Uploaded files are stored in Cloudinary under the lens_lm_chats folder with timestamped public IDs.",
          "Hidden Storage URLs: The files.storagePath field is marked select: false on the Chat schema and excluded from standard chat responses; downloads go through an authenticated backend redirect endpoint.",
          "Local Server Embeddings: Text extraction (pdf2json / mammoth) and vector embedding generation (Xenova/all-MiniLM-L6-v2) execute locally inside the Lens LM backend process. Document text is not sent to a third-party embedding API.",
          "Database Chunk Storage: Extracted text chunks and vectors are saved in MongoDB Atlas (DocumentChunk) and automatically expire after 30 days via a MongoDB TTL index.",
        ],
      },
    ],
  },
  {
    id: "ai-processing-and-third-parties",
    title: "AI Processing & Third-Party Services",
    summary:
      "Which external services process your data and what requires confirmation from provider policies.",
    keywords: [
      "groq",
      "cloudinary",
      "mongodb",
      "netlify",
      "render",
      "third-party",
    ],
    blocks: [
      {
        type: "paragraph",
        text: "To deliver hosted storage, database persistence, and language model responses, Lens LM relies on the following third-party infrastructure and APIs:",
      },
      {
        type: "table",
        headers: ["Service", "Role in Lens LM", "Data Shared"],
        rows: [
          [
            "Groq API (groq-sdk)",
            "LLM inference for Lens Mini, Lens Pro, and Lens Ultra.",
            "User prompts, chat message history, active custom rules, and up to top 5 retrieved document chunks.",
          ],
          [
            "Cloudinary",
            "Cloud storage for uploaded documents and images.",
            "Uploaded file binaries and generated public IDs.",
          ],
          [
            "MongoDB Atlas",
            "Primary database for accounts, chats, rules, and RAG chunks.",
            "User profiles, scrypt hashes, chat transcripts, file metadata, custom rules, text chunks, and vectors.",
          ],
          [
            "Vercel & Render",
            "Frontend hosting (lens-lm.vercel.app) and backend hosting (lens-lm.onrender.com).",
            "HTTP requests, headers, and IP addresses handled during standard web traffic.",
          ],
        ],
      },
      {
        type: "callout",
        variant: "note",
        title:
          "Third-Party Retention Policies (Requires Provider Confirmation)",
        text: "Whether Groq, Cloudinary, MongoDB Atlas, Netlify, or Render retain transient API logs, request payloads, or backups on their own infrastructure—and for how long—is governed by each provider's privacy terms and account configuration and cannot be independently verified from this application's codebase alone.",
      },
    ],
  },
  {
    id: "chat-history-and-rules",
    title: "Chat History, Rules & Browser Data",
    summary:
      "How conversations, custom instructions, and browser storage behave over time.",
    keywords: ["history", "rules", "retention", "ttl", "browser", "voice"],
    blocks: [
      {
        type: "list",
        items: [
          "Chat Persistence: Chats and messages stored in the Chat collection do not have an automatic expiration (TTL) index; they remain stored until you delete the chat.",
          "Custom Rules Persistence: Rules saved in the Rules Editor are stored in MongoDB (UserRule) and cached in your browser's localStorage under vscode_rules_tabs_v1_<userId>.",
          "Browser Voice Playback: Text-to-Speech uses your browser's local window.speechSynthesis engine. Note that depending on your browser and OS, 'Online' or 'Natural' OS voices may stream audio through your browser vendor's speech service.",
          "Nodemailer Diagnostic Endpoint: The backend includes an email transport utility and diagnostic /api/auth/email-status endpoint, but user registration and login do not send transactional emails in the current build.",
        ],
      },
    ],
  },
  {
    id: "data-access-retention-deletion",
    title: "Data Access, Deletion & User Rights",
    summary:
      "What deletion controls exist in Lens LM today and what gaps currently exist.",
    keywords: ["delete", "retention", "rights", "export", "account deletion"],
    blocks: [
      {
        type: "heading",
        level: 2,
        id: "what-you-can-delete",
        text: "Available Controls in the App",
      },
      {
        type: "list",
        items: [
          "Export Chat Transcripts: In Chat History, use 'Export Transcript' to download any conversation as a .txt file.",
          "Delete a Conversation: Deleting a chat via Chat History removes the Chat document from MongoDB, deletes its DocumentChunk records, and calls Cloudinary's destroy API for attached files.",
          "Delete Individual Files: Removing a file via the Sources panel or Documents manager calls Cloudinary destroy and removes the file metadata from the chat. (Note: in the current backend controller, single-file deletion does not purge existing DocumentChunk records for that fileId; those chunks remain until the 30-day TTL or full chat deletion.)",
          "Clear Custom Rules: Clearing rules or calling DELETE /api/auth/rules removes stored rules from MongoDB. Clearing your browser site data removes localStorage/sessionStorage caches.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "areas-requiring-confirmation",
        text: "Account Deletion & Unverified Areas",
      },
      {
        type: "callout",
        variant: "info",
        title: "No self-service account deletion endpoint",
        text: "The current backend API does not expose an automated 'Delete Account' route to erase a User record and all associated data in one click. To request manual account removal or confirm database backup retention windows, contact the developer via https://paulhere.netlify.app.",
      },
    ],
  },
];

// Build flat searchable index across all three sections
export const getAllSearchableTopics = () => {
  const results = [];

  for (const cat of DOCUMENTATION_CATEGORIES) {
    for (const topic of cat.topics) {
      results.push({
        sectionId: "documentation",
        sectionLabel: "Documentation",
        categoryId: cat.id,
        categoryTitle: cat.title,
        ...topic,
      });
    }
  }

  for (const topic of SUPPORT_TOPICS) {
    results.push({
      sectionId: "support",
      sectionLabel: "Support",
      categoryId: "support",
      categoryTitle: "Support",
      ...topic,
    });
  }

  for (const topic of PRIVACY_TOPICS) {
    results.push({
      sectionId: "privacy",
      sectionLabel: "Privacy",
      categoryId: "privacy",
      categoryTitle: "Privacy",
      ...topic,
    });
  }

  return results;
};

export const extractTopicHeadings = (topic) => {
  if (!topic || !Array.isArray(topic.blocks)) return [];
  return topic.blocks
    .filter((b) => b.type === "heading" && b.id && b.text)
    .map((b) => ({
      id: b.id,
      text: b.text,
      level: b.level || 2,
    }));
};

export const getTopicTextCorpus = (topic) => {
  if (!topic) return "";
  const parts = [topic.title, topic.summary, ...(topic.keywords || [])];

  for (const block of topic.blocks || []) {
    if (block.text) parts.push(block.text);
    if (block.title) parts.push(block.title);
    if (Array.isArray(block.items)) {
      for (const item of block.items) {
        if (typeof item === "string") parts.push(item);
        else if (item && typeof item === "object") {
          parts.push(item.title || "", item.description || "", item.q || "", item.a || "");
        }
      }
    }
    if (Array.isArray(block.rows)) {
      for (const row of block.rows) {
        parts.push(...row);
      }
    }
  }

  return parts.join(" ").toLowerCase();
};
