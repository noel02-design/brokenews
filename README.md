# 🚨 BrokeNews — Affiliate & Deal Aggregator

**The US market's #1 Amazon deal aggregator.** Built with Next.js 14 App Router, Supabase, and Tailwind CSS.

---

## 🚀 Features

- **Smart URL Converter** — Paste any Amazon URL to find active coupons & inject affiliate tags
- **Live Deal Feed** — Filterable grid with countdown timers, discount badges, click tracking
- **Creator / Influencer Dashboard** — Referral links, click analytics, 70/30 revenue split
- **Supabase Auth** — Email/password sign up with profile auto-creation via DB trigger
- **Full RLS** — Row Level Security ensures creators only see their own data

---

## 🛠️ Local Development Setup

### 1. Clone & Install

```bash
git clone <your-repo>
cd amazon
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Fill in your values in `.env.local`:

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_AFFILIATE_TAG` | Amazon Associates → Account Settings |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` for local dev |

### 3. Run the Supabase SQL Schema

1. Go to your [Supabase Dashboard](https://app.supabase.com)
2. Select your project → **SQL Editor**
3. Open `schema.sql` from this project root
4. Paste the entire contents and click **Run**

This will create:
- `profiles` table (with `handle_new_user` trigger for auto-profile creation)
- `deals` table (with seed data)
- `clicks` table (click tracking)
- `earnings` table (revenue share)
- All RLS policies

### 4. Configure Supabase Auth

In your Supabase Dashboard → **Authentication → URL Configuration**:
- **Site URL**: `http://localhost:3000` (or your production URL)
- **Redirect URLs**: Add `http://localhost:3000/auth/callback`

### 5. Start the Dev Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## 📁 Project Structure

```
├── app/
│   ├── api/
│   │   ├── click/route.ts       # Click tracking API
│   │   └── convert/route.ts     # URL conversion API
│   ├── auth/
│   │   ├── callback/route.ts    # OAuth callback
│   │   ├── login/page.tsx
│   │   └── signup/page.tsx
│   ├── dashboard/page.tsx       # Protected creator dashboard
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx                 # Homepage
├── components/
│   ├── dashboard/               # StatsCard, ReferralLinkBox, ClicksChart
│   ├── deals/                   # DealCard, DealFeed, CategoryFilter
│   ├── hero/                    # UrlConverter
│   ├── layout/                  # Navbar, Footer
│   └── ui/                      # Button, Badge, Card, Input, Skeleton
├── lib/
│   ├── actions/deals.ts         # Server Actions
│   ├── affiliate.ts             # Affiliate tag injection
│   ├── supabase/
│   │   ├── client.ts            # Browser Supabase client
│   │   └── server.ts            # Server Supabase client
│   └── utils.ts                 # cn, formatPrice, extractASIN, etc.
├── types/index.ts               # TypeScript types
├── middleware.ts                # Auth guard + ref cookie
├── schema.sql                   # Supabase SQL schema (run this!)
└── .env.example                 # Environment variable template
```

---

## 🌐 Deployment on Vercel

```bash
vercel deploy
```

Or push to GitHub and connect via the Vercel Dashboard.

**Required environment variables** — add all `.env.local` values in Vercel → Project → Settings → Environment Variables.

---

## 🔗 Affiliate Attribution

1. A visitor lands on `brokenews.com/?ref=CREATOR_CODE`
2. Middleware reads `?ref=` and stores `bn_ref` cookie (30 days, httpOnly)
3. When the visitor clicks "Grab Deal", the `/api/click` endpoint:
   - Reads `bn_ref` cookie → looks up creator profile
   - Logs click in `clicks` table with `referrer_id`
   - User is redirected to Amazon with your affiliate tag

---

## 📊 Revenue Model

| Party | Share |
|---|---|
| Creator / Influencer | 70% |
| Platform (BrokeNews) | 30% |

Baseline estimate: **$0.35 per click**. Actual Amazon commissions vary by category (1–10%).

---

## ⚡ Amazon Associate Disclosure

> As an Amazon Associate, BrokeNews earns from qualifying purchases. Product prices and availability are accurate as of the date/time indicated and are subject to change.
