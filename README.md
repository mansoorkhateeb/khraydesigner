<p align="center">
  <img src="public/khrayDARK.png" alt="Khray Logo" width="120" />
</p>

<h1 align="center">KHRAY — Graphic Client Manager</h1>

<p align="center">
  <em>A sleek, dark-themed client & project management tool built for freelance graphic designers.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=white&style=for-the-badge" />
  <img src="https://img.shields.io/badge/Vite-8.0-646CFF?logo=vite&logoColor=white&style=for-the-badge" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?logo=tailwindcss&logoColor=white&style=for-the-badge" />
  <img src="https://img.shields.io/badge/Supabase-Database_+_Auth_+_Storage-3FCF8E?logo=supabase&logoColor=white&style=for-the-badge" />
  <img src="https://img.shields.io/badge/License-Private-a855f7?style=for-the-badge" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel&logoColor=white&style=flat-square" />
  <img src="https://img.shields.io/badge/Currency-₹_INR-orange?style=flat-square" />
  <img src="https://img.shields.io/badge/Auth-Owner_Only_🔒-a855f7?style=flat-square" />
</p>

---

## 🎨 About

**Khray Client Manager** is a personal productivity web app designed by and for **Mansoor "Khray"** — an 18-year-old freelance graphic designer with 4+ years of experience. It replaces scattered notes, spreadsheets, and DMs with one unified workspace to manage everything about your design business.

Think of it as a **Notion-like tool built specifically for freelance creatives** — simpler, faster, and tailored to how graphic designers actually work.

### Who is this for?

- Freelance graphic designers who juggle multiple clients
- Creatives who want to track projects, payments, and deliverables in one place
- Anyone who needs to generate professional PDF receipts on the fly

---

## ✨ Features

### 📊 Dashboard
- **At-a-glance stats** — monthly earnings, pending payments, active projects, total clients
- **Deadline alerts** — color-coded: overdue (red), today (amber), this week (blue)
- **Recent projects** feed with status badges
- **Pending payments** list so nothing slips through the cracks

### 👥 Client Management
- Add clients with just a **name** (only required field)
- Expandable **optional details**: phone, email, Instagram, WhatsApp, notes
- **Repeat client detection** — amber "🔁 Returning" badge for clients with 2+ projects
- Quick "+ New Order" per client card
- Search, edit, and delete clients

### 📁 Project Management (Comprehensive)
- **Full CRUD** — create, edit, delete projects with rich metadata
- **Inline quick-add client** — add a new client right from the order form
- **Smart autofill** — selecting a service auto-fills name & price
- **Bulk mode** — quantity × price-per-item for batch orders
- **Final Delivery** — public-facing deliverables with 16:9 thumbnail previews
- **Resources** — private internal files (PSDs, references, etc.)
- **Revision tracking** — numeric counter shown on project cards
- **Tags & tools** — comma-separated, displayed as colored pills
- **Auto-saving notes** — dedicated Notes tab with debounced persistence
- **7 status options**: `Inquiry` → `In Progress` → `Delivered` → `Completed` → `Paid` → `Pending Payment` → `Cancelled`
- **5-tab detail view**: Overview · Delivery · Resources · Payments · Notes
- Search & filter by status, client, or keyword

### 📎 File Storage (Supabase Storage)
- **Permanent file storage** — deliverables and resources are uploaded to Supabase Storage (CDN-backed)
- **Up to 50MB per file** — no more base64 blob limits
- **All file types** supported — images, PSDs, ZIPs, PDFs, etc.
- **Public URLs** for thumbnails and downloads — files are never lost
- **Auto-cleanup** — deleting a file from a project also removes it from storage

### 💳 Payment Tracking
- Record payments against any project
- Supports **7 payment methods**: UPI, Cash, Bank Transfer, Google Pay, PhonePe, Paytm, Other
- Payment date & optional note per transaction
- Auto-generates a receipt on every payment
- Automatically marks project as "Paid" when balance reaches zero

### 🧾 PDF Receipt Generation
- **Professional A4 invoice-style** receipts with dark purple theme
- Purple accent design matching the app's brand
- Large **Khray logo** embedded directly in the PDF
- Two-column layout: Bill To / Receipt Details
- Styled **table** with header row (description, qty, rate, amount)
- **Totals card** with purple accent showing project total, payment amount, and balance due
- **PAID stamp** (green bordered badge) auto-applied when fully paid
- Thank-you section + contact footer
- Sequential receipt numbering (`KHRAY-0001`, `KHRAY-0002`, ...)
- One-click download from the Receipts page

### 📈 Analytics & Pricing Intelligence
- **Monthly revenue bar chart** (custom, no external chart library)
- **Top 5 clients** by total revenue
- **Popular services** with usage counts
- **Pricing intelligence** — detects trending (up/down/stable), suggests price raises when avg actual price exceeds template by 15%

### 🛠️ Service Templates
- Pre-loaded with 6 common design services:

  | Service | Default Price |
  |---------|--------------|
  | YouTube Thumbnail | ₹500 |
  | Logo Design | ₹2,000 |
  | Poster Design | ₹800 |
  | Social Media Post | ₹300 |
  | Brand Identity | ₹5,000 |
  | Banner Design | ₹600 |

- Add, edit, delete custom services
- Auto-fills price when selecting a service in project forms

---

## 🔐 Authentication & Security

The app uses **Supabase Auth** with email/password login and an **owner-only lock**:

| Layer | Protection |
|-------|-----------|
| **Frontend** | `VITE_OWNER_EMAIL` env var — only your email can log in. Anyone else sees "Access denied" |
| **Backend (RLS)** | Every database table has Row Level Security — queries are scoped to `auth.uid()` |
| **Storage** | Supabase Storage RLS policies — only authenticated users can upload/delete files |
| **No signup** | There's no registration page. You create your account directly in the Supabase dashboard |

### Creating your account

1. Go to your Supabase Dashboard → **Authentication** → **Users**
2. Click **"Add user"** → **"Create new user"**
3. Enter your email & password
4. *(Optional)* Go to **Authentication** → **Settings** → disable **"Enable email confirmations"** for instant access
5. Use those credentials to log in to the app

---

## 🎯 Design System

The entire app uses a **custom dark theme** with purple accents matching the Khray brand:

| Token | Value | Usage |
|-------|-------|-------|
| `dark-950` | `#0a0a0f` | Page background |
| `dark-900` | `#101016` | Card backgrounds |
| `dark-800` | `#16161e` | Elevated surfaces |
| `dark-700` | `#1e1e28` | Input backgrounds |
| `dark-600` | `#2a2a36` | Borders |
| `dark-500` | `#3a3a48` | Subtle borders |
| `khray` | `#a855f7` | Primary accent (purple) |
| `khray-light` | `#c084fc` | Light accent |
| `khray-dark` | `#7c3aed` | Hover states |
| `khray-dim` | `rgba(168,85,247,0.15)` | Tinted backgrounds |

---

## 🗂️ Project Structure

```
graphic-client-manager/
├── public/
│   ├── khrayDARK.png          # Logo (favicon & public)
│   └── khray-baner.png        # Banner image
├── src/
│   ├── assets/
│   │   ├── khrayDARK.png      # Logo image
│   │   └── logoBase64.js      # Logo as base64 for PDF embedding
│   ├── components/
│   │   ├── Modal.jsx           # Reusable modal overlay (standard & wide)
│   │   ├── Sidebar.jsx         # Fixed sidebar with nav, branding & logout
│   │   ├── LoadingScreen.jsx   # Full-screen loading spinner
│   │   └── Toast.jsx           # Toast notification component
│   ├── pages/
│   │   ├── Dashboard.jsx       # Stats, deadline alerts, recent projects
│   │   ├── Clients.jsx         # Client CRUD with repeat detection
│   │   ├── Projects.jsx        # Full project management (delivery, resources, payments)
│   │   ├── Receipts.jsx        # Receipt list with PDF download
│   │   ├── Services.jsx        # Service template CRUD
│   │   ├── Analytics.jsx       # Revenue charts & pricing intelligence
│   │   └── Login.jsx           # Email/password auth (owner-only lock)
│   ├── App.jsx                 # Root app with auth gate + page routing
│   ├── main.jsx                # React entry point
│   ├── index.css               # Tailwind v4 imports & custom theme
│   ├── store.jsx               # React Context + Supabase data layer + file storage
│   ├── supabase.js             # Supabase client configuration
│   ├── receiptPdf.js           # jsPDF receipt generator (A4 dark theme)
│   └── utils.js                # Formatters, status colors, constants
├── supabase-schema.sql         # Database schema + RLS + storage bucket (idempotent)
├── vercel.json                 # Vercel SPA deployment config
├── .env.example                # Environment variable template
├── .gitignore                  # Git ignore rules
├── index.html                  # HTML entry with favicon & title
├── vite.config.js              # Vite + React + Tailwind CSS v4 config
├── package.json                # Dependencies & scripts
└── eslint.config.js            # ESLint config
```

---

## 💾 Data Architecture

All data is stored in **Supabase** (PostgreSQL + Storage) with **Row Level Security**:

### Database Tables

| Table | Contents |
|-------|----------|
| `clients` | Client records (name, contact info, notes) |
| `projects` | Projects with metadata, delivery & resource file references (JSONB) |
| `payments` | Payment records linked to projects & clients |
| `receipts` | Denormalized receipt data for PDF generation |
| `services` | Service templates with default pricing |
| `receipt_counter` | Auto-incrementing receipt number per user |

### Storage Bucket

| Bucket | Purpose |
|--------|---------|
| `project-files` | Deliverables & resources — public read, authenticated write/delete |

> **File references** are stored as JSONB arrays in the `projects` table (with `storagePath` and `url` fields), while the actual files live in Supabase Storage with CDN-backed public URLs.

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ (tested with v25.6.0)
- **npm** v9+ (tested with v11.8.0)
- A free **Supabase** account at [supabase.com](https://supabase.com)

### 1. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/graphic-client-manager.git
cd graphic-client-manager
npm install
```

### 2. Set Up Supabase

1. **Create a new project** at [app.supabase.com](https://app.supabase.com)
2. Go to **SQL Editor** → click **"New query"**
3. Paste the contents of `supabase-schema.sql` and click **"Run"**
   - ✅ Safe to re-run — all statements are idempotent
4. Go to **Authentication** → **Users** → **"Add user"** → **"Create new user"**
   - Enter your email & password — this is your login
5. *(Recommended)* Go to **Authentication** → **Settings** → disable **"Enable email confirmations"**
6. Go to **Settings** → **API** and copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **Publishable key** / anon key (starts with `eyJ...` or `sb_publishable_...`)

### 3. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your values:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key-here
VITE_OWNER_EMAIL=your-email@example.com
```

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | The **publishable** (anon) key from Settings → API |
| `VITE_OWNER_EMAIL` | Your email — only this email can log in |

### 4. Run Locally

```bash
npm run dev
```

Open **http://localhost:5173** and log in with the email/password you created in Supabase.

---

## 🌐 Deploy to Vercel

1. **Push to GitHub** (make sure `.env` is gitignored — it is by default)

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/graphic-client-manager.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) → **"New Project"** → import your GitHub repo

3. **Framework Preset**: Vite

4. Add **Environment Variables** in Vercel project settings:

   | Key | Value |
   |-----|-------|
   | `VITE_SUPABASE_URL` | `https://xxxxx.supabase.co` |
   | `VITE_SUPABASE_ANON_KEY` | Your publishable key |
   | `VITE_OWNER_EMAIL` | Your email address |

5. Click **Deploy** → done! 🚀

Your app will be live at `your-project.vercel.app` with full database, auth, and file storage.

---

## 🧰 Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| **Build Tool** | Vite | 8.0.0-beta.13 |
| **UI Library** | React | 19.2.0 |
| **Styling** | Tailwind CSS (v4 Vite plugin) | 4.1.18 |
| **Icons** | Lucide React | 0.563.0 |
| **PDF Generation** | jsPDF | 4.1.0 |
| **Database** | Supabase (PostgreSQL) | latest |
| **Auth** | Supabase Auth | latest |
| **File Storage** | Supabase Storage | latest |
| **Routing** | react-router-dom | 7.13.0 |
| **State** | React Context API | — |
| **Hosting** | Vercel | — |

---

## 📋 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Build optimized production bundle |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint checks |

---

## 🪙 Currency & Locale

- All monetary values are displayed in **Indian Rupees (₹)**
- Number formatting uses the `en-IN` locale (e.g., ₹5,000)
- Dates are formatted as `DD Mon YYYY` (e.g., 10 Feb 2026)

---

## 📱 Responsive Design

- **Desktop**: Fixed left sidebar (256px) + content area
- **Mobile / Tablet**: Hamburger menu with slide-over sidebar overlay
- All grids adapt from 1 → 2 → 3 columns based on viewport
- Modals are scroll-safe with `max-h-[90vh]`

---

## 🔮 Future Ideas

- [ ] Export all data as JSON backup
- [ ] Import data from JSON
- [ ] Client portfolio / shareable project gallery
- [ ] Invoice generation (multi-item)
- [ ] Dark / light theme toggle
- [ ] Drag-and-drop Kanban board for projects

---

<p align="center">
  <strong>Built with 💜 by Mansoor "Khray"</strong><br/>
  <em>Graphic Designer · 4+ Years Experience</em>
</p>
#   k h r a y d e s i g n e r  
 