-- Run this SQL in your Supabase SQL Editor

-- 0. Create Events Table (Required for Foreign Keys)
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  location TEXT NOT NULL,
  program_year TEXT NOT NULL,
  ticket_prices numeric[] DEFAULT '{}'::numeric[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS for events
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public read access to events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Allow admins full access to events" ON public.events FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.users
    WHERE users.id = auth.uid() AND users.role = 'admin'
  )
);

-- 1. Create Ticket Tiers Table
CREATE TABLE public.ticket_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price DECIMAL NOT NULL,
  online_capacity INTEGER NOT NULL DEFAULT 0,
  tickets_sold_online INTEGER NOT NULL DEFAULT 0,
  requires_uni_email BOOLEAN NOT NULL DEFAULT false,
  max_per_user INTEGER
);

-- Add index for faster reads
CREATE INDEX idx_ticket_tiers_event_id ON public.ticket_tiers(event_id);

-- Enable RLS
ALTER TABLE public.ticket_tiers ENABLE ROW LEVEL SECURITY;

-- Allow public read access to tiers
CREATE POLICY "Allow public read access to ticket_tiers" ON public.ticket_tiers
  FOR SELECT USING (true);
  
-- Allow admins to manage tiers
CREATE POLICY "Allow admins to insert ticket_tiers" ON public.ticket_tiers
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

CREATE POLICY "Allow admins to update ticket_tiers" ON public.ticket_tiers
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );


-- 2. Create Ticket Bookings Table
CREATE TABLE public.ticket_bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  ticket_tier_id UUID NOT NULL REFERENCES public.ticket_tiers(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  quantity INTEGER NOT NULL,
  total_price DECIMAL NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  qr_code_data TEXT NOT NULL UNIQUE DEFAULT gen_random_uuid()::text,
  scanned BOOLEAN NOT NULL DEFAULT false,
  scanned_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add indexes
CREATE INDEX idx_ticket_bookings_user_id ON public.ticket_bookings(user_id);
CREATE INDEX idx_ticket_bookings_event_id ON public.ticket_bookings(event_id);
CREATE UNIQUE INDEX idx_ticket_bookings_qr_code ON public.ticket_bookings(qr_code_data);

-- Enable RLS
ALTER TABLE public.ticket_bookings ENABLE ROW LEVEL SECURITY;

-- Users can read their own bookings
CREATE POLICY "Users can read own ticket_bookings" ON public.ticket_bookings
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own bookings
CREATE POLICY "Users can insert own ticket_bookings" ON public.ticket_bookings
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Admins can view all bookings
CREATE POLICY "Admins can view all ticket_bookings" ON public.ticket_bookings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );

-- Admins can update bookings (for scanning)
CREATE POLICY "Admins can update ticket_bookings" ON public.ticket_bookings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM public.users
      WHERE users.id = auth.uid() AND users.role = 'admin'
    )
  );


-- 3. Function to safely book tickets and increment sold count
CREATE OR REPLACE FUNCTION process_ticket_booking(
  p_event_id UUID,
  p_ticket_tier_id UUID,
  p_user_id UUID,
  p_customer_name TEXT,
  p_customer_email TEXT,
  p_customer_phone TEXT,
  p_quantity INTEGER,
  p_total_price DECIMAL
) RETURNS UUID AS $$
DECLARE
  v_available INTEGER;
  v_booking_id UUID;
BEGIN
  -- Lock the tier row for update
  SELECT (online_capacity - tickets_sold_online) INTO v_available
  FROM public.ticket_tiers
  WHERE id = p_ticket_tier_id
  FOR UPDATE;

  -- Verify availability
  IF v_available < p_quantity THEN
    RAISE EXCEPTION 'Not enough tickets available';
  END IF;

  -- Create booking
  INSERT INTO public.ticket_bookings (
    event_id, ticket_tier_id, user_id, customer_name, 
    customer_email, customer_phone, quantity, total_price, status
  ) VALUES (
    p_event_id, p_ticket_tier_id, p_user_id, p_customer_name,
    p_customer_email, p_customer_phone, p_quantity, p_total_price, 'pending'
  ) RETURNING id INTO v_booking_id;

  -- Update sold count
  UPDATE public.ticket_tiers
  SET tickets_sold_online = tickets_sold_online + p_quantity
  WHERE id = p_ticket_tier_id;

  RETURN v_booking_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
