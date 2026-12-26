-- Daily Community Targeted Loot + First-Uploader Flame Streaks
-- Reset cycle key: YYYY-MM-DD (based on 08:00 UTC / 12:00 AM PST daily reset).

CREATE TABLE IF NOT EXISTS public.daily_targeted_loot (
  reset_cycle_id TEXT PRIMARY KEY,
  entries JSONB NOT NULL DEFAULT '[]'::jsonb,
  uploaded_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  uploaded_by_name TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  streak_count INT NOT NULL DEFAULT 1,
  confirmations INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.targeted_loot_streaks (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT NOT NULL,
  current_streak INT NOT NULL DEFAULT 0,
  longest_streak INT NOT NULL DEFAULT 0,
  last_first_upload_cycle TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.daily_targeted_loot ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.targeted_loot_streaks ENABLE ROW LEVEL SECURITY;

-- Anyone can view today's targeted loot and streaks
DROP POLICY IF EXISTS "daily_targeted_loot_read_all" ON public.daily_targeted_loot;
CREATE POLICY "daily_targeted_loot_read_all"
  ON public.daily_targeted_loot
  FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "targeted_loot_streaks_read_all" ON public.targeted_loot_streaks;
CREATE POLICY "targeted_loot_streaks_read_all"
  ON public.targeted_loot_streaks
  FOR SELECT
  USING (true);

-- Any signed-in Discord user can submit or update today's targeted loot
DROP POLICY IF EXISTS "daily_targeted_loot_insert_auth" ON public.daily_targeted_loot;
CREATE POLICY "daily_targeted_loot_insert_auth"
  ON public.daily_targeted_loot
  FOR INSERT
  TO authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "daily_targeted_loot_update_auth" ON public.daily_targeted_loot;
CREATE POLICY "daily_targeted_loot_update_auth"
  ON public.daily_targeted_loot
  FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Users update their own streak row when claiming the first upload of the day
DROP POLICY IF EXISTS "targeted_loot_streaks_write_own" ON public.targeted_loot_streaks;
CREATE POLICY "targeted_loot_streaks_write_own"
  ON public.targeted_loot_streaks
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Enable Realtime updates for live community sync
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.daily_targeted_loot;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;
