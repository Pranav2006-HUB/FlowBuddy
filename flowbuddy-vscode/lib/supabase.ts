import { createClient } from "@supabase/supabase-js";

// Import this only from server-side code for privileged operations.
// Never put SUPABASE_SERVICE_ROLE_KEY in a NEXT_PUBLIC_ variable.
export function getSupabaseServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase server credentials are not configured.");
  return createClient(url, key, { auth: { persistSession: false } });
}
