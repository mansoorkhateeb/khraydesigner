<p align="center">
  <img src="public/khray-baner.png" alt="Khray Banner" width="600" />
</p>

<h1 align="center">KHRAY — Graphic Client Manager</h1>

<p align="center">
  <strong>All-in-one project, client & payment manager for freelance graphic designers.</strong>
</p>

<p align="center">
  <a href="#-getting-started"><img src="https://img.shields.io/badge/Get_Started-→-a855f7?style=for-the-badge" /></a>
  <a href="#-deploy-to-vercel"><img src="https://img.shields.io/badge/Deploy-Vercel-000?logo=vercel&logoColor=white&style=for-the-badge" /></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square" />
  <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&style=flat-square" />
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white&style=flat-square" />
  <img src="https://img.shields.io/badge/Supabase-DB_·_Auth_·_Storage-3FCF8E?logo=supabase&logoColor=white&style=flat-square" />
  <img src="https://img.shields.io/badge/₹_INR-Currency-orange?style=flat-square" />
  <img src="https://img.shields.io/badge/Owner_Only-🔒-a855f7?style=flat-square" />
</p>

<br/>

## ⚡ What is this?

A **personal web app** built by and for **Mansoor "Khray"** — a freelance graphic designer — to manage clients, track projects, record payments, and generate professional PDF receipts. All in one dark-themed dashboard.

> Think **Notion meets invoicing**, but built specifically for how designers actually work.

<br/>

## ✨ Features

<table>
<tr>
<td width="50%">

### 📊 Dashboard
Real-time stats, deadline alerts (overdue / today / this week), recent projects & pending payments.

### 👥 Clients
One-click add. Repeat client detection with 🔁 badges. Quick "+ New Order" per client.

### 📁 Projects
Full order lifecycle with 7 statuses. Bulk mode, smart autofill, revision tracking, tags & tools. **5-tab detail view**: Overview · Delivery · Resources · Payments · Notes.

</td>
<td width="50%">

### 💳 Payments
7 payment methods (UPI, GPay, PhonePe, etc.). Auto-receipt generation. Auto-marks "Paid" at zero balance.

### 🧾 PDF Receipts
Dark purple A4 invoices with embedded logo, styled tables, PAID stamp, and sequential numbering (`KHRAY-0001`).

### 📈 Analytics
Revenue charts, top clients, popular services, and **pricing intelligence** that suggests when to raise prices.

</td>
</tr>
</table>

### 📎 File Storage

Upload deliverables & resources (up to **50MB/file**) to Supabase Storage — CDN-backed, permanent, never lost.

### 🛠️ Service Templates

6 pre-loaded services (YouTube Thumbnail ₹500, Logo ₹2,000, Brand Identity ₹5,000, etc.) with auto-fill pricing.

<br/>

## 🔐 Security

| Layer | How it works |
|:------|:------------|
| **Frontend lock** | `VITE_OWNER_EMAIL` — wrong email? Instant "Access denied." |
| **Auth** | Supabase email + password — wrong password? Rejected server-side. |
| **Database** | Row Level Security on every table — scoped to `auth.uid()` |
| **Storage** | RLS policies — only authenticated users can upload/delete |
| **No signup** | Account created manually in Supabase dashboard |

<br/>

## 🚀 Getting Started

**Prerequisites:** Node.js 18+ &nbsp;·&nbsp; npm 9+ &nbsp;·&nbsp; Free [Supabase](https://supabase.com) account

### 1 · Set up Supabase

1. Create a project at [app.supabase.com](https://app.supabase.com)
2. **SQL Editor** → paste `supabase-schema.sql` → Run *(safe to re-run)*
3. **Auth → Users → Add user** → enter your email & password
4. **Auth → Settings** → disable "Enable email confirmations"
5. **Settings → API** → copy your **Project URL** and **Publishable key**

### 2 · Configure & Run

```bash
git clone https://github.com/mansoorkhateeb/khraydesigner.git
cd khraydesigner
npm install
cp .env.example .env
```

Fill in `.env`:

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your-publishable-key
VITE_OWNER_EMAIL=your-email@example.com
```

```bash
npm run dev
```

Open **http://localhost:5173** → log in with your Supabase credentials.

<br/>

## 🌐 Deploy to Vercel

```bash
git add . && git commit -m "Initial commit"
git push -u origin main
```

1. [vercel.com](https://vercel.com) → **New Project** → import repo
2. **Framework**: Vite
3. Add env vars: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_OWNER_EMAIL`
4. **Deploy** → live at `your-project.vercel.app` 🚀

<br/>

## 🗂️ Structure

```
src/
├── pages/
│   ├── Dashboard.jsx      # Stats & deadline alerts
│   ├── Clients.jsx        # Client CRUD + repeat detection
│   ├── Projects.jsx       # Orders, delivery, resources, payments
│   ├── Receipts.jsx       # Receipt list + PDF download
│   ├── Services.jsx       # Service templates
│   ├── Analytics.jsx      # Revenue charts & pricing intel
│   └── Login.jsx          # Owner-only auth gate
├── components/
│   ├── Sidebar.jsx        # Navigation + logout
│   ├── Modal.jsx          # Reusable overlay
│   ├── Toast.jsx          # Notifications
│   └── LoadingScreen.jsx  # Loading state
├── App.jsx                # Auth + routing
├── store.jsx              # Supabase data layer + file storage
├── supabase.js            # Client config
├── receiptPdf.js          # PDF generator (A4 dark theme)
├── utils.js               # Formatters & constants
└── index.css              # Tailwind v4 theme
```

<br/>

## 🧰 Tech Stack

<table>
<tr>
<td><strong>Frontend</strong></td>
<td>React 19 · Vite 8 · Tailwind CSS 4 · Lucide Icons · react-router-dom</td>
</tr>
<tr>
<td><strong>Backend</strong></td>
<td>Supabase (PostgreSQL + Auth + Storage + RLS)</td>
</tr>
<tr>
<td><strong>PDF</strong></td>
<td>jsPDF — dark purple themed A4 receipts</td>
</tr>
<tr>
<td><strong>Hosting</strong></td>
<td>Vercel (SPA with rewrites)</td>
</tr>
</table>

<br/>

## 📋 Scripts

```bash
npm run dev       # Dev server with HMR
npm run build     # Production build → dist/
npm run preview   # Preview production locally
npm run lint      # ESLint
```

<br/>

## 🎯 Design

Custom dark theme with purple accents:

`#0a0a0f` · `#101016` · `#16161e` · `#1e1e28` · `#2a2a36` — dark grays
`#a855f7` · `#c084fc` · `#7c3aed` — **khray purple**

Currency: **₹ INR** (`en-IN` locale) · Dates: `DD Mon YYYY`
Responsive: desktop sidebar → mobile hamburger menu

<br/>

---

<p align="center">
  <strong>Built with 💜 by Mansoor "Khray"</strong><br/>
  <sub>Graphic Designer · 4+ Years Experience</sub>
</p>

## License

[MIT](LICENSE)
