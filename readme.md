# Lens LM

> An AI-powered document research assistant built with React, Node.js, MongoDB, and Groq. Upload PDFs, Word documents, spreadsheets, and code files — then ask questions and get accurate answers grounded in your documents using Retrieval-Augmented Generation (RAG).

---

## Features

- **Email & password authentication** - secure registration and login using `scrypt` salted password hashing, HS256 JWT `httpOnly` cookies, and `Bearer` token fallback for cross-origin browsers
- **Multi-model AI** : **Lens Mini**, **Lens Pro**, and **Lens Ultra** routed via Groq (`groq-sdk`)
- **RAG pipeline** : semantic search over uploaded documents using local `Xenova/all-MiniLM-L6-v2` embeddings (`@xenova/transformers`) stored in MongoDB
- **Document support** : PDF (`pdf2json`), DOCX/DOC (`mammoth`), TXT, Markdown, CSV, XLS/XLSX, images (`jpg`, `jpeg`, `png`), and code files (`js`, `jsx`, `py`, `html`, `css`)
- **Custom AI rules** : multi-tab Markdown rules editor (up to 20 tabs) persisted per-user in MongoDB and automatically appended to system prompts
- **Chat history** : full conversation browser with search, pinned filter, preview, and resume support
- **Pin & manage chats** : create, rename, delete, pin/unpin chats, and regenerate responses
- **File management** : upload up to 5 files per request (10 MB max each, 20 files max per chat) with Cloudinary cloud storage and background RAG indexing
- **Voice output** : browser Web Speech API (`window.speechSynthesis`) text-to-speech playback with an interactive voice selector
- **Dark / light theme** : persistent CSS variable-based theming with one-click toggle
- **Responsive design** : mobile drawer support for side panel, sources panel, and dedicated mobile profile view
- **Security** : JWT `httpOnly` cookies + `Bearer` header support, Helmet.js, CORS allowlist, rate limiting, input validation, and user-scoped data isolation

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS v4, Redux Toolkit, React Router v7, Framer Motion, GSAP |
| Backend | Node.js (ESM), Express 5, Mongoose 9 |
| Database | MongoDB Atlas |
| AI / LLM | Groq API (`groq-sdk`) |
| Embeddings | `@xenova/transformers` — `Xenova/all-MiniLM-L6-v2` (runs locally, no external API) |
| Document Parsing | `pdf2json` (PDF), `mammoth` (DOC/DOCX) |
| File Storage | Cloudinary (`multer` + `multer-storage-cloudinary`) |
| Authentication | JWT (HS256) + Node `crypto.scrypt` password hashing |
| Speech | Browser Web Speech API (`window.speechSynthesis`) |

---

## Model Routing

| UI Model Name | Groq Model ID |
|---|---|
| `Lens Mini` | `openai/gpt-oss-20b` |
| `Lens Pro` | `openai/gpt-oss-120b` |
| `Lens Ultra` | `openai/gpt-oss-120b` |

---

## Installation

### Prerequisites

- Node.js 20+ (or 22+)
- A MongoDB Atlas cluster (free tier works)
- A Cloudinary account (free tier works)
- A Groq API key : [console.groq.com](https://console.groq.com)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd "Lens LM"
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create `backend/.env` (see [Environment Variables](#environment-variables) below), then start the backend:

```bash
npm start
```

### 3. Frontend setup

```bash
cd ../frontend
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

---

## Environment Variables

### `backend/.env`

```env
# ── Server ──────────────────────────────────────────
PORT=5000
NODE_ENV=development              # "production" in prod
CLIENT_URL=http://localhost:5173  # Must match frontend origin exactly

# ── MongoDB ─────────────────────────────────────────
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<dbname>

# ── Authentication ───────────────────────────────────
# Must be at least 32 characters
JWT_SECRET=<min-32-char-random-secret>
JWT_EXPIRES_IN=1d

# ── Cloudinary ──────────────────────────────────────
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=000000000000000
CLOUDINARY_API_SECRET=your-api-secret

# ── AI / Groq ────────────────────────────────────────
GROQ_API_KEY=gsk_...

# ── Email Status / Nodemailer (optional) ─────────────
EMAIL_USER=you@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx  # 16-character Gmail App Password
```

### `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
# Production example: https://lens-lm.onrender.com/api
```

---

## API Reference

All routes are prefixed with `/api`. Auth, chat, file, and rule routes are mounted under `/api/auth`.

### Authentication & Profile

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new account with email & password | Public |
| `POST` | `/api/auth/login` | Log in with email & password, receive JWT cookie + token | Public |
| `GET` | `/api/auth/me` | Get current authenticated user profile | Required |
| `PATCH` | `/api/auth/profile` | Update `name` or `username` | Required |
| `POST` | `/api/auth/logout` | Clear JWT cookie | Required |

### Chat Management

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/chats` | Create a new chat | Required |
| `GET` | `/api/auth/chats` | List user chats (pinned first, then recent, up to 100) | Required |
| `GET` | `/api/auth/chats/:chatId` | Get single chat with messages and files | Required |
| `DELETE` | `/api/auth/chats/:chatId` | Delete chat, Cloudinary files, and RAG chunks | Required |
| `PATCH` | `/api/auth/chats/:chatId/rename` | Rename chat title | Required |
| `PATCH` | `/api/auth/chats/:chatId/pin` | Toggle pinned status | Required |
| `POST` | `/api/auth/chats/:chatId/messages` | Send message with selected model and get AI reply | Required |

### File Management

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/chats/:chatId/files` | Upload up to 5 files (`files` field, max 10 MB each) and trigger RAG indexing | Required |
| `GET` | `/api/auth/chats/:chatId/files/:fileId/download` | Redirect to file download URL | Required |
| `DELETE` | `/api/auth/chats/:chatId/files/:fileId` | Delete a file from Cloudinary and the chat | Required |

### User Rules

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/api/auth/rules` | Get saved rule tabs and `activeTabId` | Required |
| `POST` | `/api/auth/rules` | Create or replace user rule tabs | Required |
| `PATCH` | `/api/auth/rules` | Update user rule tabs | Required |
| `DELETE` | `/api/auth/rules` | Clear all saved rules for the user | Required |

### Miscellaneous

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/api/health` | Health check and current environment | Public |
| `GET` | `/api/auth/email-status` | Check Nodemailer Gmail SMTP configuration status | Public |

---

## Architecture

### Authentication Flow

```text
User registers or logs in
  → POST /api/auth/register or POST /api/auth/login
  → Password hashed/verified via crypto.scrypt (16-byte random salt) + crypto.timingSafeEqual
  → JWT (HS256) returned in response and set as httpOnly cookie (SameSite=None, Secure=true in prod)

All subsequent requests
  → Frontend sends cookie (withCredentials: true) and Authorization: Bearer <token>
  → auth.middleware.js verifies JWT and attaches req.user
```

### RAG & Prompt Pipeline

```text
User uploads file(s)
  → Stored in Cloudinary (lens_lm_chats)
  → Background worker extracts text (pdf2json / mammoth / raw text)
  → Text split into 1000-character chunks (200-character overlap)
  → Embedded locally with Xenova/all-MiniLM-L6-v2 and saved to MongoDB (DocumentChunk)

User sends chat message
  → User custom rules loaded from UserRule and appended to system prompt
  → If chat has files, query is embedded and top 5 chunks by cosine similarity are injected as context
  → Request routed to Groq model mapped from Lens Mini / Lens Pro / Lens Ultra
```

### Security Measures

- **Cookies & Tokens**: `httpOnly: true`, `sameSite: "none"` + `secure: true` in production (`sameSite: "lax"` locally), plus `Bearer` token support
- **Password Storage**: Per-user random 16-byte salt with `crypto.scrypt` (64-byte derived key) and constant-time comparison via `crypto.timingSafeEqual`
- **Rate Limiting**: 300 requests / 15 min on `/api`; 15 requests / 15 min on `/api/auth/login`; 10 requests / 15 min on `/api/auth/register`
- **Headers & Payloads**: Helmet.js (`crossOriginResourcePolicy: "cross-origin"`), `x-powered-by` disabled, JSON body limit `100kb`, URL-encoded limit `20kb`
- **Database Isolation**: `strict: "throw"` on Mongoose schemas, `select: false` on `passwordHash` and `files.storagePath`, and user-scoped queries (`{ _id: chatId, user: req.user._id }`)

---

## Troubleshooting

### Backend won't start

- **`Missing required environment variable`** — verify `MONGO_URI`, `JWT_SECRET`, and `CLIENT_URL` are set in `backend/.env` or your hosting environment.
- **`JWT_SECRET must be a secret of at least 32 characters.`** — generate a random secret of 32+ characters.
- **`EADDRINUSE: port 5000`** — stop the conflicting process (`npx kill-port 5000` or `taskkill /F /IM node.exe` on Windows).

### CORS errors in browser

- Ensure `CLIENT_URL` matches your frontend origin without a trailing slash (for example `http://localhost:5173` locally or `https://lenslm.netlify.app` in production). Preview deployments on `*.netlify.app` and `lens-lm*.vercel.app` are also permitted by [server.js](backend/server.js).

---

## License

This project was built by **Joydeep Paul**. All rights reserved.
