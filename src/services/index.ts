/**
 * Service interfaces and client placeholders for CCC Arena
 * (Supabase, Telegram Payment verification, and AI GameGuide)
 */

export interface ServiceResponse<T> {
  data: T | null;
  error: Error | null;
}
