-- Fix infinite recursion in user_roles and role checking
DROP POLICY IF EXISTS "Admins can manage user roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;

-- Create a SECURITY DEFINER function to check admin role without triggering RLS recursion
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Now recreate user_roles policies cleanly:
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Admins can manage user roles"
  ON public.user_roles FOR ALL
  USING (public.is_admin(auth.uid()));

-- Also optimize tournaments and games policies to use public.is_admin()
DROP POLICY IF EXISTS "Admins or creators can manage tournaments" ON public.tournaments;
CREATE POLICY "Admins or creators can manage tournaments"
  ON public.tournaments FOR ALL
  USING (auth.uid() = created_by OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Developers can update their own games" ON public.games;
CREATE POLICY "Developers can update their own games"
  ON public.games FOR UPDATE
  USING (auth.uid() = developer_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Published games viewable by everyone" ON public.games;
CREATE POLICY "Published games viewable by everyone"
  ON public.games FOR SELECT
  USING (status = 'published' OR auth.uid() = developer_id OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Only admins can view moderation actions" ON public.moderation_actions;
CREATE POLICY "Only admins can view moderation actions"
  ON public.moderation_actions FOR SELECT
  USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Users can view reports they created" ON public.reports;
CREATE POLICY "Users can view reports they created"
  ON public.reports FOR SELECT
  USING (auth.uid() = reporter_id OR public.is_admin(auth.uid()));

