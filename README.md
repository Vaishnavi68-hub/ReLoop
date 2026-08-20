# ReLoop — Full Stack Web Application

> **Stop useful things from becoming waste.**

A fully functional sustainability-tech platform that prevents waste by connecting item donors with nearby schools, NGOs, hostels, and community organizations.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed ([download](https://nodejs.org))

### Option 1: Double-click to run
Double-click `start.bat` in Windows Explorer.

### Option 2: Manual (open a terminal in this folder)
```bash
npm install
npm run dev
```
Then open **http://localhost:5173** in your browser.

---

## 🌐 Deploy to Vercel (Free)

1. Push this folder to a GitHub repository
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Framework: **Vite** (auto-detected)
4. Click **Deploy**

The `vercel.json` SPA routing config is already included.

---

## 🎬 Live Demo Flow (Hackathon)

Use **Demo Account → Donor (Institution)** to log in instantly.

| Step | Action |
|------|--------|
| 1 | Open ReLoop → click **Get Started** → Use Demo (Donor) |
| 2 | Click **List an Item** → fill form → click Analyze Photo → List Item |
| 3 | Open **Find Resources** → see the new listing |
| 4 | Click a listing → view Match Scores |
| 5 | Click **Request This Resource** → fill form → Send Request |
| 6 | Go to **My Activity** → Requests Received tab → Accept |
| 7 | Click **Mark Transfer in Progress** → **Mark Successfully Reused** |
| 8 | Open **Impact Dashboard** → metrics update live |

---

## 🏗️ Architecture

```
src/
├── types/          TypeScript types (Item, Request, User, etc.)
├── data/           Demo seed data (5 items, 5 orgs, sample requests)
├── store/          localStorage data layer (useStore hook)
├── lib/
│   ├── matcher.ts  Matching algorithm (category + qty + condition + distance)
│   ├── impact.ts   Waste avoided calculator (category weights)
│   └── location.ts Haversine distance, city → coordinates
├── components/     Shared UI + feature components
└── pages/
    ├── Home.tsx
    ├── Auth.tsx              Sign in / register / demo login
    ├── ListItem.tsx          Form + AI analyzer + validation
    ├── FindResources.tsx     Search + filters + item grid
    ├── ItemDetail.tsx        Full detail + match scores + request modal
    ├── MyActivity.tsx        Owner + recipient dashboards
    ├── ImpactDashboard.tsx   Live metrics + charts
    └── InstitutionalInventory.tsx  Bulk listing + auto-match
```

## 📊 How Matching Works

Score = weighted sum of 4 factors:
- **Category match** (30 pts) — exact match required
- **Quantity** (25 pts) — item quantity ≥ recipient need
- **Condition** (20 pts) — Good > Repairable > Poor
- **Distance** (25 pts) — <2 km = 25, <5 km = 22, <10 km = 18...

## ⚖️ How Waste Estimation Works

```
Estimated waste avoided = quantity × average weight (kg) per category
```

| Item | Weight |
|------|--------|
| Desk | 20 kg |
| Chair | 7 kg |
| Table | 25 kg |
| Laptop | 2 kg |
| Book | 0.5 kg |

All figures are labeled **Estimated** throughout the UI.

---

## 🔌 Connect a Real Database (Future)

The data layer is isolated in `src/store/useStore.ts`.
Replace the localStorage operations with Supabase calls using the same function signatures — the UI requires zero changes.

```typescript
// Current: localStorage
localStorage.setItem(STORAGE_KEY, JSON.stringify(state));

// Future: Supabase
await supabase.from('items').insert(newItem);
```

---

Built for sustainability hackathon 2024 · Preventing waste, one item at a time. ♻️
