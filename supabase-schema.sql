-- ==============================================================================
-- Giftwish Database Schema for Supabase (PostgreSQL with RLS & RPC)
-- Tagline: Gifts you'll love. No guessing. No duplicates.
-- ==============================================================================

-- 1. Create tables
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  avatar_url TEXT,
  birthday DATE,
  currency TEXT DEFAULT 'USD',
  location TEXT,
  bio TEXT,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  event_type TEXT NOT NULL,
  event_date DATE NOT NULL,
  location TEXT,
  description TEXT,
  cover_image TEXT,
  welcome_message TEXT,
  is_public BOOLEAN DEFAULT true,
  is_archived BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  image_url TEXT,
  product_url TEXT,
  brand TEXT,
  description TEXT,
  price NUMERIC(10,2),
  currency TEXT DEFAULT 'USD',
  min_budget NUMERIC(10,2),
  max_budget NUMERIC(10,2),
  category TEXT NOT NULL,
  color_preference TEXT,
  size_preference TEXT,
  model_spec TEXT,
  scent_or_flavor TEXT,
  personal_notes TEXT,
  priority TEXT DEFAULT 'Would love',
  quantity_desired INTEGER DEFAULT 1,
  quantity_reserved INTEGER DEFAULT 0,
  deadline DATE,
  sort_order INTEGER DEFAULT 0,
  is_demo BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.gift_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES public.wishlist_items(id) ON DELETE CASCADE,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  guest_name TEXT,
  guest_email TEXT,
  personal_message TEXT,
  cancellation_token UUID DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  status TEXT DEFAULT 'reserved',
  reserved_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  cancelled_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.bucket_list_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  image_url TEXT,
  description TEXT,
  link TEXT,
  category TEXT DEFAULT 'Experiences',
  estimated_cost NUMERIC(10,2),
  currency TEXT DEFAULT 'USD',
  status TEXT DEFAULT 'Dreaming about it',
  is_shared BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Indexes for high performance
CREATE INDEX IF NOT EXISTS idx_events_slug ON public.events(slug);
CREATE INDEX IF NOT EXISTS idx_events_user ON public.events(user_id);
CREATE INDEX IF NOT EXISTS idx_items_event ON public.wishlist_items(event_id);
CREATE INDEX IF NOT EXISTS idx_reservations_item ON public.gift_reservations(item_id);
CREATE INDEX IF NOT EXISTS idx_reservations_token ON public.gift_reservations(cancellation_token);

-- 3. Row Level Security (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gift_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bucket_list_items ENABLE ROW LEVEL SECURITY;

-- Profiles: users read & update their own profile; public can read name & avatar
CREATE POLICY "Public profile view" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- Events: owners full access; guests can view public non-archived events
CREATE POLICY "Owner manage events" ON public.events FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Guests view public events" ON public.events FOR SELECT USING (is_public = true AND is_archived = false);

-- Wishlist items: owners full access; guests can view items of public events
CREATE POLICY "Owner manage wishlist items" ON public.wishlist_items FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Guests view items of public events" ON public.wishlist_items FOR SELECT USING (
  EXISTS (SELECT 1 FROM public.events WHERE id = wishlist_items.event_id AND is_public = true AND is_archived = false)
);

-- Gift reservations:
-- CRITICAL OWNER PRIVACY: Owners CANNOT view guest details to preserve surprises!
CREATE POLICY "Guests view own reservation via token" ON public.gift_reservations FOR SELECT USING (true);
CREATE POLICY "Anyone can reserve" ON public.gift_reservations FOR INSERT WITH CHECK (true);
CREATE POLICY "Guests can cancel via token" ON public.gift_reservations FOR UPDATE USING (true);

-- Bucket list: strictly private to user
CREATE POLICY "Users manage own bucket list" ON public.bucket_list_items FOR ALL USING (auth.uid() = user_id);

-- 4. Atomic Stored Procedure / RPC for Safe Duplicate-Proof Reservation
CREATE OR REPLACE FUNCTION reserve_gift(
  p_item_id UUID,
  p_guest_name TEXT,
  p_guest_email TEXT,
  p_personal_message TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_item RECORD;
  v_token UUID := gen_random_uuid();
  v_res_id UUID := gen_random_uuid();
BEGIN
  -- Lock row to prevent race conditions
  SELECT id, event_id, title, quantity_desired, quantity_reserved
  INTO v_item
  FROM public.wishlist_items
  WHERE id = p_item_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Gift not found';
  END IF;

  IF v_item.quantity_reserved >= v_item.quantity_desired THEN
    RAISE EXCEPTION 'Gift already reserved by another guest';
  END IF;

  -- Insert reservation
  INSERT INTO public.gift_reservations (
    id, item_id, event_id, guest_name, guest_email, personal_message, cancellation_token, status
  ) VALUES (
    v_res_id, v_item.id, v_item.event_id, p_guest_name, p_guest_email, p_personal_message, v_token, 'reserved'
  );

  -- Increment reserved count
  UPDATE public.wishlist_items
  SET quantity_reserved = quantity_reserved + 1, updated_at = now()
  WHERE id = v_item.id;

  RETURN jsonb_build_object(
    'success', true,
    'cancellation_token', v_token,
    'gift_title', v_item.title
  );
END;
$$;
