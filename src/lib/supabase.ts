import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Supabase client for WealthOS cloud auth + sync.
 *
 * Cloud sync is OPTIONAL. The app works fully in local-only mode when
 * these env vars are not set — in that case this module returns null
 * and nothing here is ever called. Never put real keys in code: set
 * them in `.env.local` for local dev, or in the Vercel project settings
 * (Settings → Environment Variables) for the live site:
 *
 *   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
 *   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
 *
 * Only the public anon key belongs in the app. Never use the
 * `service_role` key here — it bypasses Row Level Security.
 */

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** True when Supabase is configured and cloud features can work. */
export function isCloudConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

let client: SupabaseClient | null | undefined;

/** The shared browser client, or null when cloud sync is not configured. */
export function getSupabase(): SupabaseClient | null {
  if (client !== undefined) return client;

  if (!supabaseUrl || !supabaseAnonKey) {
    client = null;
    return client;
  }

  // Auth sessions persist in localStorage, so signing in on the web
  // site also signs in the Windows .exe and Android .apk wrappers —
  // they all load the same site. No cookies/server session needed.
  client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  return client;
}
