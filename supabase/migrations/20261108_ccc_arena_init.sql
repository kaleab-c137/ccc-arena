-- ==============================================================================
-- CCC ARENA — COMPLETE PRODUCTION DATABASE MIGRATION
-- Project: pxmpbwesuiosgokmfwbh (CCC Arena)
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. IDENTITY & PROFILES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  avatar_color TEXT DEFAULT '#8b5cf6',
  bio TEXT DEFAULT 'Competitive player & indie game enthusiast',
  country TEXT DEFAULT 'Ethiopia',
  city TEXT DEFAULT 'Addis Ababa',
  level INT DEFAULT 1,
  xp INT DEFAULT 0,
  role TEXT CHECK (role IN ('player', 'developer', 'admin')) DEFAULT 'player',
  gaming_platforms TEXT[] DEFAULT '{"PC"}',
  favorite_games TEXT[] DEFAULT '{}',
  playstyles TEXT[] DEFAULT '{"Competitive", "Team player"}',
  languages TEXT[] DEFAULT '{"EN", "AM"}',
  kd_ratio NUMERIC(4, 2) DEFAULT 1.38,
  win_rate_pct NUMERIC(5, 2) DEFAULT 58.4,
  matches_played INT DEFAULT 1284,
  playtime_hours INT DEFAULT 2840,
  is_online BOOLEAN DEFAULT false,
  currently_playing TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- User roles junction/audit table
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('player', 'developer', 'admin')) NOT NULL,
  granted_at TIMESTAMPTZ DEFAULT now(),
  granted_by UUID REFERENCES public.profiles(id),
  UNIQUE (user_id, role)
);

-- Trigger to auto-create profile on Supabase Auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  base_username TEXT;
  clean_username TEXT;
BEGIN
  base_username := COALESCE(
    NEW.raw_user_meta_data->>'username',
    SPLIT_PART(NEW.email, '@', 1),
    'player_' || SUBSTRING(NEW.id::text FROM 1 FOR 6)
  );
  clean_username := REGEXP_REPLACE(base_username, '[^a-zA-Z0-9_]', '_', 'g');

  INSERT INTO public.profiles (
    id,
    username,
    display_name,
    avatar_url,
    avatar_color,
    role
  )
  VALUES (
    NEW.id,
    clean_username,
    COALESCE(NEW.raw_user_meta_data->>'display_name', clean_username),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NULL),
    '#8b5cf6',
    'player'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'player')
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ------------------------------------------------------------------------------
-- 2. GAMES & LIBRARY
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.games (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  genre TEXT NOT NULL,
  description TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  accent_color TEXT DEFAULT '#8b5cf6',
  platforms TEXT[] DEFAULT '{"PC"}',
  developer_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  developer_name TEXT NOT NULL DEFAULT 'CCC Studios',
  player_count_label TEXT DEFAULT '10K playing',
  player_count_num INT DEFAULT 10000,
  popularity_score INT DEFAULT 100,
  is_ethiopian_spotlight BOOLEAN DEFAULT false,
  is_featured BOOLEAN DEFAULT false,
  price_etb NUMERIC DEFAULT 0,
  status TEXT CHECK (status IN ('draft', 'pending_review', 'published')) DEFAULT 'published',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.game_platforms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id UUID REFERENCES public.games(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  release_date DATE,
  UNIQUE (game_id, platform)
);

CREATE TABLE IF NOT EXISTS public.user_library (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  game_id UUID REFERENCES public.games(id) ON DELETE CASCADE,
  hours_played NUMERIC DEFAULT 0,
  is_favorite BOOLEAN DEFAULT false,
  acquired_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, game_id)
);

-- ------------------------------------------------------------------------------
-- 3. SOCIAL SYSTEM & FRIENDSHIPS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.friendships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  addressee_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('pending', 'accepted', 'rejected')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT different_users CHECK (requester_id != addressee_id),
  UNIQUE (requester_id, addressee_id)
);

CREATE TABLE IF NOT EXISTS public.blocked_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  blocker_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  blocked_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now(),
  CONSTRAINT different_block_users CHECK (blocker_id != blocked_id),
  UNIQUE (blocker_id, blocked_id)
);

-- ------------------------------------------------------------------------------
-- 4. LOOKING FOR GROUP (LFG)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.lfg_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  game_id UUID REFERENCES public.games(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  mode TEXT DEFAULT 'Ranked',
  region TEXT DEFAULT 'Africa',
  platforms TEXT[] DEFAULT '{"PC"}',
  rank_requirement TEXT DEFAULT 'Any rank',
  has_mic BOOLEAN DEFAULT true,
  is_eighteen_plus BOOLEAN DEFAULT false,
  max_squad_size INT NOT NULL DEFAULT 5,
  current_squad_size INT NOT NULL DEFAULT 1,
  status TEXT CHECK (status IN ('open', 'full', 'closed')) DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.lfg_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES public.lfg_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('host', 'member')) DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (session_id, user_id)
);

-- Function to maintain current_squad_size
CREATE OR REPLACE FUNCTION public.sync_lfg_participant_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.lfg_sessions
    SET current_squad_size = (
      SELECT COUNT(*) FROM public.lfg_participants WHERE session_id = NEW.session_id
    ),
    status = CASE
      WHEN (SELECT COUNT(*) FROM public.lfg_participants WHERE session_id = NEW.session_id) >= max_squad_size THEN 'full'
      ELSE 'open'
    END
    WHERE id = NEW.session_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.lfg_sessions
    SET current_squad_size = (
      SELECT COUNT(*) FROM public.lfg_participants WHERE session_id = OLD.session_id
    ),
    status = 'open'
    WHERE id = OLD.session_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_lfg_participant_change ON public.lfg_participants;
CREATE TRIGGER on_lfg_participant_change
  AFTER INSERT OR DELETE ON public.lfg_participants
  FOR EACH ROW EXECUTE FUNCTION public.sync_lfg_participant_count();

-- ------------------------------------------------------------------------------
-- 5. COMMUNITIES
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.communities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  initials TEXT NOT NULL,
  accent_color TEXT DEFAULT '#8b5cf6',
  category TEXT DEFAULT 'General',
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  member_count INT DEFAULT 1,
  online_count INT DEFAULT 1,
  is_private BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.community_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_id UUID REFERENCES public.communities(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('member', 'moderator', 'admin', 'owner')) DEFAULT 'member',
  joined_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (community_id, user_id)
);

-- Trigger to maintain community member count
CREATE OR REPLACE FUNCTION public.sync_community_member_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.communities
    SET member_count = (SELECT COUNT(*) FROM public.community_members WHERE community_id = NEW.community_id)
    WHERE id = NEW.community_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE public.communities
    SET member_count = (SELECT COUNT(*) FROM public.community_members WHERE community_id = OLD.community_id)
    WHERE id = OLD.community_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_community_member_change ON public.community_members;
CREATE TRIGGER on_community_member_change
  AFTER INSERT OR DELETE ON public.community_members
  FOR EACH ROW EXECUTE FUNCTION public.sync_community_member_count();

-- ------------------------------------------------------------------------------
-- 6. TOURNAMENTS
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.tournaments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  game_id UUID REFERENCES public.games(id) ON DELETE SET NULL,
  game_title TEXT NOT NULL,
  description TEXT,
  banner_image TEXT NOT NULL,
  prize_pool TEXT NOT NULL,
  prize_amount_etb NUMERIC DEFAULT 0,
  max_teams INT NOT NULL DEFAULT 32,
  registered_teams INT NOT NULL DEFAULT 0,
  start_date TIMESTAMPTZ NOT NULL,
  registration_deadline TIMESTAMPTZ NOT NULL,
  venue TEXT DEFAULT 'Online',
  is_online BOOLEAN DEFAULT true,
  status TEXT CHECK (status IN ('registration_open', 'active', 'completed')) DEFAULT 'registration_open',
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tournament_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id UUID REFERENCES public.tournaments(id) ON DELETE CASCADE,
  team_name TEXT NOT NULL,
  captain_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  contact_info TEXT,
  status TEXT CHECK (status IN ('registered', 'confirmed', 'cancelled')) DEFAULT 'registered',
  registered_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (tournament_id, captain_id)
);

CREATE OR REPLACE FUNCTION public.sync_tournament_reg_count()
RETURNS TRIGGER AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE public.tournaments
    SET registered_teams = (SELECT COUNT(*) FROM public.tournament_registrations WHERE tournament_id = NEW.tournament_id AND status != 'cancelled')
    WHERE id = NEW.tournament_id;
  ELSIF (TG_OP = 'DELETE' OR TG_OP = 'UPDATE') THEN
    UPDATE public.tournaments
    SET registered_teams = (SELECT COUNT(*) FROM public.tournament_registrations WHERE tournament_id = COALESCE(NEW.tournament_id, OLD.tournament_id) AND status != 'cancelled')
    WHERE id = COALESCE(NEW.tournament_id, OLD.tournament_id);
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_tournament_reg_change ON public.tournament_registrations;
CREATE TRIGGER on_tournament_reg_change
  AFTER INSERT OR UPDATE OR DELETE ON public.tournament_registrations
  FOR EACH ROW EXECUTE FUNCTION public.sync_tournament_reg_count();

-- ------------------------------------------------------------------------------
-- 7. MESSAGING & REALTIME CHAT
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  is_group BOOLEAN DEFAULT false,
  title TEXT,
  last_message_text TEXT,
  last_message_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.conversation_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  unread_count INT DEFAULT 0,
  last_read_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (conversation_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  message_text TEXT NOT NULL,
  message_type TEXT CHECK (message_type IN ('text', 'game_invite', 'media')) DEFAULT 'text',
  metadata JSONB DEFAULT '{}',
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Trigger to update conversation on new message
CREATE OR REPLACE FUNCTION public.sync_conversation_on_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.conversations
  SET
    last_message_text = NEW.message_text,
    last_message_at = NEW.created_at,
    updated_at = NEW.created_at
  WHERE id = NEW.conversation_id;

  -- Increment unread for all members other than sender
  UPDATE public.conversation_members
  SET unread_count = unread_count + 1
  WHERE conversation_id = NEW.conversation_id AND user_id != NEW.sender_id;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_new_message ON public.messages;
CREATE TRIGGER on_new_message
  AFTER INSERT ON public.messages
  FOR EACH ROW EXECUTE FUNCTION public.sync_conversation_on_message();

-- ------------------------------------------------------------------------------
-- 8. PAYMENTS (TELEGRAM BOT ARCHITECTURE)
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.payment_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  item_type TEXT CHECK (item_type IN ('game', 'tournament_entry', 'battle_pass', 'custom')) NOT NULL,
  item_title TEXT NOT NULL,
  item_id UUID,
  amount NUMERIC NOT NULL,
  currency TEXT DEFAULT 'ETB',
  payment_provider TEXT DEFAULT 'Telegram_Partner_Bot',
  telegram_order_ref TEXT UNIQUE NOT NULL,
  telegram_charge_id TEXT,
  status TEXT CHECK (status IN ('initiated', 'pending_verification', 'completed', 'failed', 'refunded')) DEFAULT 'initiated',
  raw_payload JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 9. ADMINISTRATION & MODERATION
-- ------------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_type TEXT CHECK (target_type IN ('user', 'game', 'community', 'message', 'tournament')) NOT NULL,
  target_id UUID NOT NULL,
  target_title TEXT,
  category TEXT NOT NULL,
  reason TEXT NOT NULL,
  priority TEXT CHECK (priority IN ('low', 'medium', 'high')) DEFAULT 'medium',
  status TEXT CHECK (status IN ('open', 'under_review', 'resolved', 'dismissed')) DEFAULT 'open',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.moderation_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  report_id UUID REFERENCES public.reports(id) ON DELETE SET NULL,
  moderator_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  target_id UUID NOT NULL,
  target_type TEXT NOT NULL,
  action_type TEXT CHECK (action_type IN ('warning', 'suspend', 'ban', 'delete_content', 'approve')) NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ------------------------------------------------------------------------------
-- 10. ROW LEVEL SECURITY (RLS) POLICIES
-- ------------------------------------------------------------------------------

-- Enable RLS across all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.games ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_platforms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blocked_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lfg_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lfg_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tournament_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;

-- Profiles: Public read, self update
CREATE POLICY "Public profiles are viewable by everyone"
  ON public.profiles FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Games: Public read published games, developers can manage their own
CREATE POLICY "Published games viewable by everyone"
  ON public.games FOR SELECT
  USING (status = 'published' OR auth.uid() = developer_id OR EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Developers can insert games"
  ON public.games FOR INSERT
  WITH CHECK (auth.uid() = developer_id OR auth.uid() IS NOT NULL);

CREATE POLICY "Developers can update their own games"
  ON public.games FOR UPDATE
  USING (auth.uid() = developer_id OR EXISTS (
    SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'
  ));

-- User Library
CREATE POLICY "Users can view their own library"
  ON public.user_library FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert into their own library"
  ON public.user_library FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Friendships
CREATE POLICY "Users can view their friendships"
  ON public.friendships FOR SELECT
  USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

CREATE POLICY "Users can send friend requests"
  ON public.friendships FOR INSERT
  WITH CHECK (auth.uid() = requester_id);

CREATE POLICY "Users can update requests received"
  ON public.friendships FOR UPDATE
  USING (auth.uid() = addressee_id OR auth.uid() = requester_id);

CREATE POLICY "Users can remove friendships"
  ON public.friendships FOR DELETE
  USING (auth.uid() = requester_id OR auth.uid() = addressee_id);

-- LFG Sessions
CREATE POLICY "Anyone can view open LFG sessions"
  ON public.lfg_sessions FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create LFG sessions"
  ON public.lfg_sessions FOR INSERT
  WITH CHECK (auth.uid() = host_id);

CREATE POLICY "Hosts can update their LFG sessions"
  ON public.lfg_sessions FOR UPDATE
  USING (auth.uid() = host_id);

CREATE POLICY "Hosts can delete their LFG sessions"
  ON public.lfg_sessions FOR DELETE
  USING (auth.uid() = host_id);

-- LFG Participants
CREATE POLICY "Anyone can view LFG participants"
  ON public.lfg_participants FOR SELECT
  USING (true);

CREATE POLICY "Users can join LFG sessions"
  ON public.lfg_participants FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave or hosts remove LFG participants"
  ON public.lfg_participants FOR DELETE
  USING (
    auth.uid() = user_id OR
    EXISTS (
      SELECT 1 FROM public.lfg_sessions WHERE id = lfg_participants.session_id AND host_id = auth.uid()
    )
  );

-- Communities
CREATE POLICY "Anyone can view communities"
  ON public.communities FOR SELECT
  USING (true);

CREATE POLICY "Authenticated users can create communities"
  ON public.communities FOR INSERT
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Community owners can update their community"
  ON public.communities FOR UPDATE
  USING (auth.uid() = created_by);

-- Community Members
CREATE POLICY "Anyone can view community members"
  ON public.community_members FOR SELECT
  USING (true);

CREATE POLICY "Users can join communities"
  ON public.community_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave communities"
  ON public.community_members FOR DELETE
  USING (auth.uid() = user_id);

-- Tournaments
CREATE POLICY "Anyone can view tournaments"
  ON public.tournaments FOR SELECT
  USING (true);

CREATE POLICY "Admins or creators can manage tournaments"
  ON public.tournaments FOR ALL
  USING (
    auth.uid() = created_by OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );

-- Tournament Registrations
CREATE POLICY "Anyone can view registrations"
  ON public.tournament_registrations FOR SELECT
  USING (true);

CREATE POLICY "Captains can register their team"
  ON public.tournament_registrations FOR INSERT
  WITH CHECK (auth.uid() = captain_id);

CREATE POLICY "Captains can cancel registration"
  ON public.tournament_registrations FOR UPDATE
  USING (auth.uid() = captain_id);

-- Conversations & Members
CREATE POLICY "Participants can view their conversations"
  ON public.conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = conversations.id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can create conversations"
  ON public.conversations FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Members can view conversation participants"
  ON public.conversation_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members AS cm
      WHERE cm.conversation_id = conversation_members.conversation_id AND cm.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can join conversations"
  ON public.conversation_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Messages: Strictly limited to conversation members
CREATE POLICY "Members can view messages in their conversations"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = messages.conversation_id AND user_id = auth.uid()
    )
  );

CREATE POLICY "Members can send messages in their conversations"
  ON public.messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.conversation_members
      WHERE conversation_id = messages.conversation_id AND user_id = auth.uid()
    )
  );

-- Payments
CREATE POLICY "Users can view their own transactions"
  ON public.payment_transactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create transactions"
  ON public.payment_transactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Reports & Moderation
CREATE POLICY "Users can submit reports"
  ON public.reports FOR INSERT
  WITH CHECK (auth.uid() = reporter_id);

CREATE POLICY "Users can view reports they created"
  ON public.reports FOR SELECT
  USING (
    auth.uid() = reporter_id OR
    EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin')
  );

CREATE POLICY "Only admins can view moderation actions"
  ON public.moderation_actions FOR SELECT
  USING (EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'));

-- ------------------------------------------------------------------------------
-- 11. SUPABASE REALTIME ENABLEMENT
-- ------------------------------------------------------------------------------

DO $$
BEGIN
  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.conversations;
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.lfg_sessions;
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.lfg_participants;
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.tournaments;
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.friendships;
  EXCEPTION WHEN OTHERS THEN NULL; END;

  BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.community_members;
  EXCEPTION WHEN OTHERS THEN NULL; END;
END $$;

-- ------------------------------------------------------------------------------
-- 12. STORAGE BUCKETS
-- ------------------------------------------------------------------------------

INSERT INTO storage.buckets (id, name, public)
VALUES
  ('avatars', 'avatars', true),
  ('game-covers', 'game-covers', true),
  ('community-images', 'community-images', true),
  ('tournament-assets', 'tournament-assets', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies: public view, authenticated upload
CREATE POLICY "Public bucket files are viewable by everyone"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('avatars', 'game-covers', 'community-images', 'tournament-assets'));

CREATE POLICY "Authenticated users can upload media"
  ON storage.objects FOR INSERT
  WITH CHECK (
    auth.role() = 'authenticated' AND
    bucket_id IN ('avatars', 'game-covers', 'community-images', 'tournament-assets')
  );

