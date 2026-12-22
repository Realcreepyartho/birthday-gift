import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? "").trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? "").trim();

const hasValidUrl =
  /^https?:\/\/[^\s/]+/i.test(supabaseUrl) &&
  !supabaseUrl.includes("YOUR_PROJECT_REF");

const hasValidKey =
  supabaseAnonKey.length > 20 && !supabaseAnonKey.includes("YOUR_SUPABASE_");

export const isSupabaseConfigured = Boolean(hasValidUrl && hasValidKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
