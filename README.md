<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-Database%20%26%20Auth-3ECF8E?style=for-the-badge&logo=supabase" alt="Supabase" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss" alt="Tailwind" />
</p>

# 🎮 ProLens — eSports Coaching Platform

**ProLens** is a professional eSports coaching platform where students can upload their gameplay VODs (Video on Demand) and receive expert analysis from top-tier coaches. Built with modern web technologies and clean architecture principles.

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture-hexagonal--ports--adapters)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Database Setup](#-database-setup)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#-available-scripts)
- [Domain Model](#-domain-model)
- [API Reference](#-api-reference)
- [Roadmap](#-roadmap)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

- 🎬 **VOD Upload** — Drag-and-drop video upload with file validation and progress tracking
- 📊 **Student Dashboard** — Track your submitted VODs, review status, and stats
- 🏗️ **Clean Architecture** — Hexagonal Architecture ensuring maintainability and testability
- 🔒 **Row Level Security** — Supabase RLS policies ensure data isolation per user
- 🎨 **Premium Dark UI** — Glassmorphism design with smooth animations
- ⚡ **Server Actions** — Next.js Server Actions for type-safe server mutations

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | Next.js 15 (App Router) | React framework with SSR/SSG |
| **Language** | TypeScript (Strict Mode) | Type safety across the entire codebase |
| **Database** | Supabase (PostgreSQL) | Managed database with RLS |
| **Auth** | Supabase Auth | Authentication & authorization (planned) |
| **Storage** | Supabase Storage | Video file storage with per-user folders |
| **Styling** | Tailwind CSS v4 | Utility-first CSS with custom design tokens |
| **Architecture** | Hexagonal (Ports & Adapters) | Clean separation of concerns |

---

## 🏛️ Architecture: Hexagonal / Ports & Adapters

ProLens follows **Hexagonal Architecture** to ensure the domain logic is completely isolated from infrastructure concerns. This makes the codebase testable, maintainable, and framework-agnostic at its core.

```
┌──────────────────────────────────────────────────────┐
│                   PRESENTATION LAYER                  │
│         (Next.js Pages, Components, Layouts)          │
├──────────────────────────────────────────────────────┤
│                   SERVER ACTIONS                      │
│          (Dependency Injection & Wiring)              │
├──────────────────────────────────────────────────────┤
│                  APPLICATION LAYER                    │
│              (Use Cases / Orchestration)              │
├──────────────────────────────────────────────────────┤
│                    DOMAIN LAYER                       │
│        (Entities, Ports/Interfaces, Value Objects)    │
│                  ★ Pure TypeScript ★                  │
├──────────────────────────────────────────────────────┤
│                INFRASTRUCTURE LAYER                   │
│     (Supabase Adapters, External Service Clients)     │
└──────────────────────────────────────────────────────┘
```

### Key Principles

- **Domain Layer** — Pure TypeScript. No framework imports. Contains entities (`Vod`), port interfaces (`IVodRepository`), and the `Result<T>` error handling pattern.
- **Application Layer** — Use cases that orchestrate domain logic. Depends only on ports, never on concrete adapters.
- **Infrastructure Layer** — Concrete implementations (adapters) like `SupabaseVodRepository`. Also contains Server Actions and UI components that interact with infrastructure.
- **Dependency Inversion** — Use cases receive repository interfaces via constructor injection. The Server Action layer performs the wiring.

---

## 📂 Project Structure

```
ProLens/
├── public/                          # Static assets
├── supabase/
│   └── schema.sql                   # Full database schema (tables, RLS, triggers)
├── src/
│   ├── app/                         # Next.js App Router
│   │   ├── globals.css              # Design system (tokens, animations, utilities)
│   │   ├── layout.tsx               # Root layout (Inter font, SEO metadata)
│   │   ├── page.tsx                 # Landing page
│   │   └── dashboard/
│   │       ├── layout.tsx           # Dashboard layout (Navbar wrapper)
│   │       └── page.tsx             # Student dashboard page
│   │
│   ├── modules/                     # Feature modules (Hexagonal)
│   │   └── vods/
│   │       ├── domain/              # 🟢 DOMAIN — Pure TypeScript
│   │       │   ├── models/
│   │       │   │   └── Vod.ts       # Vod entity, VodStatus enum
│   │       │   └── ports/
│   │       │       └── IVodRepository.ts  # Repository port interface
│   │       │
│   │       ├── application/         # 🔵 APPLICATION — Use Cases
│   │       │   └── UploadVodUseCase.ts    # Upload orchestration
│   │       │
│   │       └── infrastructure/      # 🟠 INFRASTRUCTURE — Adapters
│   │           ├── SupabaseVodRepository.ts  # Supabase adapter
│   │           ├── actions/
│   │           │   └── uploadVod.action.ts   # Server Action
│   │           └── ui/
│   │               └── UploadVodCard.tsx     # Upload UI component
│   │
│   └── shared/                      # Shared across modules
│       ├── types/
│       │   └── Result.ts            # Result<T> monad pattern
│       ├── lib/
│       │   └── supabase/
│       │       ├── client.ts        # Browser Supabase client
│       │       ├── server.ts        # Server Supabase client
│       │       └── index.ts         # Barrel exports
│       └── components/
│           └── Navbar.tsx           # Global navigation component
│
├── .env.local                       # Environment variables (git-ignored)
├── next.config.ts                   # Next.js configuration
├── tsconfig.json                    # TypeScript strict config
├── postcss.config.mjs               # PostCSS + Tailwind v4
├── eslint.config.mjs                # ESLint flat config
└── package.json                     # Dependencies and scripts
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.18+ (LTS recommended)
- **npm** 9+
- A **Supabase** project ([create one free](https://supabase.com/dashboard))

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/CristoAMH/ProLens.git
cd ProLens

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.local.example .env.local
# Edit .env.local with your Supabase credentials

# 4. Run the database schema
# Copy contents of supabase/schema.sql into your Supabase SQL Editor and run it

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the landing page, then navigate to [/dashboard](http://localhost:3000/dashboard) for the student dashboard.

---

## 🗄️ Database Setup

Run the SQL in `supabase/schema.sql` in your Supabase project's SQL Editor. This creates:

### Tables

| Table | Description |
|-------|-------------|
| `profiles` | User profiles extending `auth.users` — `id`, `email`, `role` (student/pro), `username` |
| `vods` | VOD submissions — `id`, `student_id`, `coach_id`, `video_url`, `status`, `price`, timestamps |

### Enums

| Type | Values |
|------|--------|
| `user_role` | `'student'`, `'pro'` |
| `vod_status` | `'PENDING_PAYMENT'`, `'ASSIGNED'`, `'IN_REVIEW'`, `'COMPLETED'` |

### Row Level Security (RLS)

- **Profiles**: Anyone can read; users can only update/insert their own
- **VODs**: Students see their own; coaches see assigned VODs; students can insert their own
- **Storage**: Per-user folder isolation (`vods/{user_id}/`)

### Triggers

- Auto-update `updated_at` on both tables via `update_updated_at_column()` trigger function

---

## 🔐 Environment Variables

Create a `.env.local` file in the project root:

```env
# Get these from: https://supabase.com/dashboard/project/_/settings/api
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

> ⚠️ **Never commit `.env.local` to git.** It's already in `.gitignore`.

---

## 📜 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server on `http://localhost:3000` |
| `npm run build` | Create optimized production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint checks |

---

## 🧩 Domain Model

### Vod Entity

```typescript
interface Vod {
  id: string;            // UUID
  studentId: string;     // FK → profiles.id
  coachId: string | null; // FK → profiles.id (null until assigned)
  videoUrl: string;      // Supabase Storage URL
  status: VodStatus;     // Lifecycle stage
  price: number;         // Review price
  createdAt: Date;
  updatedAt: Date;
}
```

### VOD Lifecycle

```
PENDING_PAYMENT → ASSIGNED → IN_REVIEW → COMPLETED
     ↑               ↑           ↑           ↑
  Student uploads  Payment     Coach       Coach
  the VOD          confirmed   starts      delivers
                               review      feedback
```

### Result Pattern

All application-layer operations return a discriminated union for type-safe error handling:

```typescript
type Result<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

// Usage
const result = await useCase.execute(input);
if (result.success) {
  console.log(result.data); // T — fully typed
} else {
  console.error(result.error); // string
}
```

---

## 📡 API Reference

### Server Actions

#### `uploadVodAction(formData: FormData)`

Uploads a gameplay video and creates a VOD record.

| Field | Type | Description |
|-------|------|-------------|
| `video` | `File` | Video file (MP4, WebM, MOV, AVI, MKV — max 500MB) |
| `price` | `string` | Review price in USD |

**Returns:** `ActionResult<VodResponse>`

```typescript
// Success
{ success: true, data: { id, studentId, videoUrl, status: "PENDING_PAYMENT", ... } }

// Error
{ success: false, error: "Invalid file type..." }
```

---

## 🗺️ Roadmap

- [x] Hexagonal architecture setup
- [x] VOD domain model & database schema
- [x] UploadVod use case & repository
- [x] Student Dashboard UI with VOD upload
- [ ] Supabase Auth integration (sign up / sign in)
- [ ] Shadcn/UI component library setup
- [ ] VOD list with status badges
- [ ] Coach dashboard
- [ ] Payment integration (Stripe)
- [ ] Real-time notifications
- [ ] AI-powered gameplay analysis

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is private. All rights reserved.
