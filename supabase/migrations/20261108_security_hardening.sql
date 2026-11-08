-- ==============================================================================
-- CCC ARENA — SECURITY HARDENING MIGRATION
-- Tightens role promotion, payment status transitions, and storage limits
-- ==============================================================================

-- 1. Tighten User Roles RLS
-- Users must NOT be able to insert or update user_roles directly unless they are already an admin
CREATE POLICY "Admins can manage user roles"
  ON public.user_roles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'
    )
  );

-- Users can view their own roles
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (user_id = auth.uid());

-- 2. Prevent role escalation via public.profiles UPDATE
-- Create a trigger that prevents ordinary users from changing their 'role' column in profiles
CREATE OR REPLACE FUNCTION public.protect_profile_role_escalation()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'
    ) THEN
      RAISE EXCEPTION 'Unauthorized: Only platform administrators can change user roles';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_protect_profile_role_escalation ON public.profiles;
CREATE TRIGGER tr_protect_profile_role_escalation
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role_escalation();

-- 3. Prevent users from manually marking payment transactions as 'completed'
-- Only backend service-role or webhook can mark a transaction as completed
CREATE OR REPLACE FUNCTION public.protect_payment_status_tampering()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('completed', 'refunded') AND OLD.status != NEW.status THEN
    IF auth.role() = 'authenticated' AND NOT EXISTS (
      SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role = 'admin'
    ) THEN
      RAISE EXCEPTION 'Unauthorized: Payment verification requires authenticated partner confirmation';
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS tr_protect_payment_status ON public.payment_transactions;
CREATE TRIGGER tr_protect_payment_status
  BEFORE UPDATE ON public.payment_transactions
  FOR EACH ROW EXECUTE FUNCTION public.protect_payment_status_tampering();

-- 4. Configure Storage bucket limits (5MB limit, image mime types)
UPDATE storage.buckets
SET
  file_size_limit = 5242880, -- 5 MB
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
WHERE id IN ('avatars', 'game-covers', 'community-images', 'tournament-assets');

