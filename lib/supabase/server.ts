import { createClient, type SupabaseClient } from "@supabase/supabase-js"

let supabaseServerSingleton: SupabaseClient | null = null

export function getSupabaseServer() {
  if (supabaseServerSingleton) return supabaseServerSingleton
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    throw new Error(
      "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. Add the Supabase integration and set env vars in your project.",
    )
  }
  supabaseServerSingleton = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return supabaseServerSingleton
}
