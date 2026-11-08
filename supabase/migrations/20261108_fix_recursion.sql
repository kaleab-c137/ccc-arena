-- Fix infinite recursion in conversation_members policy
DROP POLICY IF EXISTS "Members can view conversation participants" ON public.conversation_members;

-- Users can view conversation member entries if they are in that conversation
-- Use a non-recursive check: a user can view their own membership rows, or rows where they share conversation_id
-- To avoid recursion on conversation_members, we can check via conversations or a security definer function, or simply:
-- A user can view rows where user_id = auth.uid() OR where conversation_id IN (SELECT cm.conversation_id FROM conversation_members cm WHERE cm.user_id = auth.uid()) -> this still self-references.
-- Best PostgreSQL pattern: create a SECURITY DEFINER helper function:

CREATE OR REPLACE FUNCTION public.is_conversation_member(_conversation_id UUID, _user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.conversation_members
    WHERE conversation_id = _conversation_id AND user_id = _user_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Now recreate conversation_members policy using the SECURITY DEFINER function:
CREATE POLICY "Members can view conversation participants"
  ON public.conversation_members FOR SELECT
  USING (
    user_id = auth.uid() OR
    public.is_conversation_member(conversation_id, auth.uid())
  );

-- Also update messages policy to use the function to ensure zero recursion and optimal performance:
DROP POLICY IF EXISTS "Members can view messages in their conversations" ON public.messages;
CREATE POLICY "Members can view messages in their conversations"
  ON public.messages FOR SELECT
  USING (
    public.is_conversation_member(conversation_id, auth.uid())
  );

DROP POLICY IF EXISTS "Members can send messages in their conversations" ON public.messages;
CREATE POLICY "Members can send messages in their conversations"
  ON public.messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND
    public.is_conversation_member(conversation_id, auth.uid())
  );

DROP POLICY IF EXISTS "Participants can view their conversations" ON public.conversations;
CREATE POLICY "Participants can view their conversations"
  ON public.conversations FOR SELECT
  USING (
    public.is_conversation_member(id, auth.uid())
  );

