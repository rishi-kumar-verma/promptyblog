# Prompty — Modern Blog Platform

A production-ready, full-stack blog portal built with **Next.js 16**, **MongoDB**, and **NextAuth.js v5**. Supports three user roles (Admin, Creator, Reader), a rich Tiptap editor, and a full draft → review → publish workflow.

**Live:** [promptyblog.vercel.app](https://promptyblog.vercel.app)

---

## ✨ Features

### Roles & Workflow
- 🛡️ **Admin** — Review/approve/reject posts, manage users, categories, tags, comments, feature posts, view analytics
- ✍️ **Creator** — Write posts with rich editor, submit for review, edit anytime, see rejection feedback
- 📖 **Reader** — Browse, search, like, comment, follow authors

### Content
- 📝 **Tiptap editor** — Headings, lists, quotes, code blocks (syntax highlighted), tables, images, YouTube embeds, task lists, highlights, alignment
- 💾 **Auto-save** every 20 seconds + `⌘S` to save now
- 📊 **Live stats** — word count, character count, read-time
- ✅ **Publish checklist** — visual readiness indicators
- 🔄 **Draft workflow** — `draft → pending → approved / rejected → published`

### UI/UX
- 📱 **Mobile-first** — Bottom nav, drawers, safe-area support
- ⚡ **SPA feel** — App Router, client-side navigation, Framer Motion transitions
- 🌓 **Dark / light mode** — Zustand-powered
- 🎨 **Modern design** — Tailwind CSS v4, custom design tokens
- ⌨️ **Keyboard shortcuts** — `⌘B`, `⌘I`, `⌘U`, `⌘E`, `⌘Z`, `⌘S`

### Admin Panel
- Left sidebar (collapsible + mobile drawer) with badges for pending queue
- Dashboard, Analytics, All Posts, Pending Review, Comments, Categories, Tags, Users, Moderation, Settings

---

## 🧱 Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) + React 19 + TypeScript |
| Database | MongoDB (Mongoose) — local via Docker or MongoDB Atlas |
| Auth | NextAuth.js v5 (beta) with JWT + credentials provider |
| Editor | Tiptap v3 with 15+ extensions |
| Styling | Tailwind CSS v4 + custom CSS variables |
| State | Zustand (UI/theme) + SWR (server state) |
| Animation | Framer Motion |
| Validation | Zod + react-hook-form |
| Icons | lucide-react |
| Hosting | Vercel |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- Docker (for local MongoDB) **or** a MongoDB Atlas URI
- npm

### 1. Install
```bash
git clone <your-repo>
cd promptyblog
npm install
```

### 2. Environment
Create `.env.local`:
```bash
# Database — pick one
MONGODB_URI=mongodb://localhost:27017/promptyblog                       # local Docker
# MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/promptyblog?retryWrites=true&w=majority

# Auth (generate a real secret: openssl rand -base64 32)
AUTH_SECRET=change-me
NEXTAUTH_SECRET=change-me
AUTH_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
```

### 3. Start MongoDB (local)
```bash
docker run -d --name prompty-mongo -p 27017:27017 mongo:7
```

### 4. Seed
```bash
npm run seed         # admin, creator, categories
npm run seed:posts   # 8 sample posts (approved, pending, draft)
```

### 5. Run
```bash
npm run dev
```
Visit **[http://localhost:3000](http://localhost:3000)**

### 🔐 Default Login
| Role | Email | Password |
|---|---|---|
| Admin | `admin@prompty.com` | `admin123` |
| Creator | `creator@prompty.com` | `creator123` |

---

## 📜 Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Start dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Run production build |
| `npm run lint` | Lint the codebase |
| `npm run seed` | Seed admin + creator + categories |
| `npm run seed:posts` | Seed 8 sample blog posts |

---

## 📁 Project Structure

```
app/
  admin/           # Admin panel (dashboard, posts, users, ...)
    layout.tsx     # Server-side role guard + sidebar
    posts/, users/, categories/, tags/, comments/, moderation/, analytics/, settings/
  api/             # Route handlers (posts, users, tags, comments, auth, ...)
  blog/            # Public blog listing + [slug] pages
  dashboard/       # Creator dashboard (write, edit, posts list)
  login/, register/, author/[username]/, about/
components/
  admin/           # AdminSidebar
  blog/            # BlogCard, listings
  editor/          # RichEditor (Tiptap)
  layout/          # Header, Footer, MobileBottomNav
  providers.tsx    # SWR, Theme, Session providers
lib/
  auth.ts          # NextAuth main config (Node runtime)
  auth.config.ts   # Edge-safe config (no DB)
  db.ts            # Mongoose connection (cached)
  utils.ts         # cn, slugify, etc.
  validations/     # Zod schemas
models/            # Mongoose: User, Post, Category, Tag, Comment, Bookmark, Notification
scripts/           # seed-admin.js, seed-posts.js
middleware.ts      # Route protection
```

---

## 🗄️ Data Model (Simplified)

- **User** — name, email, username, password (bcrypt), role (`admin|creator|reader`), status, followers, following
- **Post** — title, slug, content (Tiptap JSON), excerpt, coverImage, author, category, tags, status (`draft|pending|approved|rejected|archived`), isFeatured, readingTime, wordCount, views, likes, publishedAt
- **Category** — name, slug, description, parent
- **Tag** — name, slug
- **Comment** — content, author, post, parentComment (replies), isApproved
- **Bookmark** — user, post
- **Notification** — recipient, sender, type, message, link, isRead

---

## 🌐 Deploying to Vercel

```bash
npm install -g vercel
vercel login
vercel                                                          # first deploy
vercel env add MONGODB_URI production                           # Atlas URI
vercel env add AUTH_SECRET production                           # openssl rand -base64 32
vercel env add NEXTAUTH_SECRET production                       # same as AUTH_SECRET
vercel env add NEXTAUTH_URL production                          # https://<your-app>.vercel.app
vercel env add AUTH_URL production                              # same
vercel --prod                                                   # redeploy
```

Then seed the production DB once (from your machine):
```bash
MONGODB_URI="mongodb+srv://..." npm run seed
MONGODB_URI="mongodb+srv://..." npm run seed:posts
```

### MongoDB Atlas checklist
1. Create free **M0** cluster
2. **Database Access** → Add user with strong password
3. **Network Access** → Allow `0.0.0.0/0` (or Vercel's IPs)
4. **Connect → Drivers → Node.js** → copy URI, add `/promptyblog` before `?`

---

## 🔐 Auth Flow

- Credentials-based (email + password, bcrypt hashed)
- JWT session strategy (works on Vercel Edge)
- **Split config:** `lib/auth.config.ts` is Edge-safe (no DB imports), `lib/auth.ts` handles Node runtime authorization
- Middleware protects `/admin/*` and `/dashboard/*`
- Admin visiting `/dashboard` root is redirected to `/admin`

---

## 🖼️ Remote Images

Configured hosts in `next.config.ts`:
- `images.unsplash.com` (seed covers)
- `res.cloudinary.com` (future uploads)
- `avatars.githubusercontent.com`, `lh3.googleusercontent.com` (OAuth avatars)

Add more hosts to `next.config.ts → images.remotePatterns` as needed.

---

## 🧪 Notes & Known Placeholders

- OAuth (Google/GitHub) — config skeleton exists, add secrets to enable
- Cloudinary image uploads — env slots reserved, upload handler not wired
- Bookmarks/Notifications — models exist, API routes pending
- Site Settings page — form present, no backing endpoint yet

---

## 📄 License

MIT — feel free to use, modify, and share.

---

Built with ☕ and Next.js.
