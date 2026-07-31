-- ============================================================
-- Broke News — Supabase SQL Schema
-- Run this in the Supabase SQL Editor to set up your database.
-- ============================================================

-- Enable pgcrypto for UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- TABLE: profiles
-- Extended user profile linked to auth.users
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'influencer', 'admin')),
  ref_code    TEXT UNIQUE NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLE: deals
-- Product deals / coupons aggregated from Amazon
-- ============================================================
CREATE TABLE IF NOT EXISTS public.deals (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asin            TEXT NOT NULL,
  title           TEXT NOT NULL,
  description     TEXT,
  original_price  NUMERIC(10, 2) NOT NULL,
  discount_price  NUMERIC(10, 2) NOT NULL,
  image_url       TEXT NOT NULL,
  amazon_url      TEXT NOT NULL,
  category        TEXT NOT NULL DEFAULT 'all' CHECK (category IN ('all','tech','home','fashion','under25','trending')),
  expires_at      TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS deals_asin_idx ON public.deals(asin);
CREATE INDEX IF NOT EXISTS deals_category_idx ON public.deals(category);
CREATE INDEX IF NOT EXISTS deals_expires_at_idx ON public.deals(expires_at);

-- ============================================================
-- TABLE: clicks
-- Click tracking for analytics and attribution
-- ============================================================
CREATE TABLE IF NOT EXISTS public.clicks (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id  UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  deal_id      UUID REFERENCES public.deals(id) ON DELETE CASCADE,
  user_agent   TEXT,
  ip_hash      TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS clicks_referrer_id_idx ON public.clicks(referrer_id);
CREATE INDEX IF NOT EXISTS clicks_deal_id_idx ON public.clicks(deal_id);
CREATE INDEX IF NOT EXISTS clicks_created_at_idx ON public.clicks(created_at);

-- ============================================================
-- TABLE: earnings
-- Revenue share records for influencer payouts
-- ============================================================
CREATE TABLE IF NOT EXISTS public.earnings (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_id  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount       NUMERIC(10, 2) NOT NULL DEFAULT 0,
  status       TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS earnings_referrer_id_idx ON public.earnings(referrer_id);
CREATE INDEX IF NOT EXISTS earnings_status_idx ON public.earnings(status);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.earnings ENABLE ROW LEVEL SECURITY;

-- PROFILES: users can only view/update their own profile
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- DEALS: publicly readable by anyone (including anon)
CREATE POLICY "deals_select_public" ON public.deals
  FOR SELECT USING (TRUE);

-- Admins can insert/update/delete deals (use service role or check role)
CREATE POLICY "deals_admin_all" ON public.deals
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- CLICKS: influencers can only see clicks attributed to them
CREATE POLICY "clicks_select_own" ON public.clicks
  FOR SELECT USING (referrer_id = auth.uid());

-- Server-side inserts use service_role which bypasses RLS
-- (click logging is done via the service role in API routes)

-- EARNINGS: influencers can only see their own earnings
CREATE POLICY "earnings_select_own" ON public.earnings
  FOR SELECT USING (referrer_id = auth.uid());

-- ============================================================
-- FUNCTION: handle_new_user
-- Auto-creates a profile row when a new user signs up
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  generated_ref_code TEXT;
BEGIN
  -- Generate a unique 8-char alphanumeric ref_code
  LOOP
    generated_ref_code := upper(substring(gen_random_uuid()::text FROM 1 FOR 8));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.profiles WHERE ref_code = generated_ref_code);
  END LOOP;

  INSERT INTO public.profiles (id, email, role, ref_code)
  VALUES (
    NEW.id,
    NEW.email,
    'user',
    generated_ref_code
  );
  RETURN NEW;
END;
$$;

-- Trigger on new auth user
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- SEED DATA — Sample deals for development
-- ============================================================
INSERT INTO public.deals (asin, title, description, original_price, discount_price, image_url, amazon_url, category, expires_at)
VALUES
  (
    'B09G9HD6PD',
    'Apple AirPods Pro (2nd Generation) with USB-C',
    'Active Noise Cancellation, Transparency Mode, Adaptive Audio, Personalized Spatial Audio',
    249.00, 189.00,
    'https://m.media-amazon.com/images/I/61f1YfTkTDL._AC_SL1500_.jpg',
    'https://www.amazon.com/dp/B09G9HD6PD',
    'tech',
    NOW() + INTERVAL '3 days'
  ),
  (
    'B08N5WRWNW',
    'Echo Dot (4th Gen) Smart Speaker with Alexa',
    'Compact smart speaker with improved audio and a built-in smart home hub',
    49.99, 22.99,
    'https://m.media-amazon.com/images/I/71JB6hM6Z6L._AC_SL1000_.jpg',
    'https://www.amazon.com/dp/B08N5WRWNW',
    'tech',
    NOW() + INTERVAL '7 days'
  ),
  (
    'B07XJ8C8F7',
    'Instant Pot Duo 7-in-1 Electric Pressure Cooker',
    'Slow cooker, rice cooker, steamer, sauté, yogurt maker & warmer — 6 Qt',
    99.95, 59.99,
    'https://m.media-amazon.com/images/I/71V1BxF0eLL._AC_SL1500_.jpg',
    'https://www.amazon.com/dp/B07XJ8C8F7',
    'home',
    NOW() + INTERVAL '2 days'
  ),
  (
    'B0BV1T3TPW',
    'COSRX Snail Mucin 96% Power Repairing Essence',
    'Face serum for anti-aging and skin hydration — 3.38 fl oz',
    25.00, 13.99,
    'https://m.media-amazon.com/images/I/61ybCDWVRzL._SL1500_.jpg',
    'https://www.amazon.com/dp/B0BV1T3TPW',
    'fashion',
    NOW() + INTERVAL '5 days'
  ),
  (
    'B0C7Q45FDD',
    'YETI Rambler 20 oz Travel Mug with Handle',
    'Stainless steel travel mug with MagSlider Lid — keeps coffee hot for hours',
    35.00, 24.99,
    'https://m.media-amazon.com/images/I/71P4xt+8pAL._AC_SL1500_.jpg',
    'https://www.amazon.com/dp/B0C7Q45FDD',
    'under25',
    NOW() + INTERVAL '4 days'
  ),
  (
    'B09B8YWXDF',
    'Kindle Paperwhite (16 GB) — Now with a 6.8" display',
    'Adjustable warm light, up to 10 weeks of battery life, IPX8 rated',
    139.99, 94.99,
    'https://m.media-amazon.com/images/I/61PJlqMfWQL._AC_SL1000_.jpg',
    'https://www.amazon.com/dp/B09B8YWXDF',
    'trending',
    NOW() + INTERVAL '6 days'
  )
ON CONFLICT DO NOTHING;
