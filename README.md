# Inkwell — A Modern Blog

A modern, high-performance, full-stack blogging platform built with **React**, **Node.js + Express**, and a custom **zero-dependency JSON Database**.

The UI is designed with an immersive dark-glassmorphism aesthetic, featuring smooth responsive layouts, vibrant radial glow accents, and responsive typography.

## Features

- **Authentication** — Register and login with email + password (JWT-based)
- **Blog Posts** — Create, read, update, and delete posts
- **Comments** — Logged-in users can comment; authors can delete their own
- **Authorization** — Only post/comment authors can edit or delete their content
- **Responsive** — Ambient dark-themed glassmorphism UI that works on all desktop and mobile devices
- **Zero-Dependency Database** — Run instantly without installing PostgreSQL, SQLite binaries, or setting up tables. Everything persists automatically to a local JSON database file.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher)

## Setup Instructions

### 1. Clone and install dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure environment variables

Create a `.env` file in the `server/` directory:

```env
PORT=5000
JWT_SECRET=your-secret-key-change-this
```

### 3. Start the app

```bash
# Terminal 1 — Start the backend
cd server
npm start

# Terminal 2 — Start the frontend
cd client
npm run dev
```

The frontend runs on `http://localhost:3000` and automatically proxies API requests to the backend on port `5000`.

## Project Structure

```
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/      # Navbar, PostCard, CommentItem, ProtectedRoute
│   │   ├── pages/           # Home, Login, Register, PostDetail, CreatePost, EditPost
│   │   ├── context/         # AuthContext (user state + JWT)
│   │   ├── api.js           # Fetch wrapper with auto-auth
│   │   ├── App.jsx          # Routes
│   │   ├── App.css          # Component styles (Dark glassmorphism UI)
│   │   ├── index.css        # Design tokens & global reset
│   │   └── main.jsx         # Entry point
│   └── vite.config.js       # Dev server + API proxy
│
├── server/                  # Express backend
│   ├── config/db.js         # Custom pure-JS JSON DB engine
│   ├── blog_db.json         # Auto-created local JSON storage
│   ├── middleware/          # auth.js (JWT), validate.js (input validation)
│   ├── routes/              # auth, posts, comments
│   └── server.js            # Entry point
│
├── .env.example             # Environment variable template
└── README.md
```

## API Endpoints

| Method | Endpoint                          | Auth? | Description          |
|--------|-----------------------------------|-------|----------------------|
| POST   | `/api/auth/register`              | No    | Register a new user  |
| POST   | `/api/auth/login`                 | No    | Login → get JWT      |
| GET    | `/api/posts`                      | No    | List all posts       |
| GET    | `/api/posts/:id`                  | No    | Get single post      |
| POST   | `/api/posts`                      | Yes   | Create a post        |
| PUT    | `/api/posts/:id`                  | Yes*  | Update post          |
| DELETE | `/api/posts/:id`                  | Yes*  | Delete post          |
| GET    | `/api/posts/:postId/comments`     | No    | List comments        |
| POST   | `/api/posts/:postId/comments`     | Yes   | Add comment          |
| DELETE | `/api/posts/:postId/comments/:id` | Yes*  | Delete comment       |

*Author only
