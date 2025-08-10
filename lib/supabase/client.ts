"use client"

import { createClient } from "@supabase/supabase-js"

let supabaseSingleton: ReturnType<typeof createClient> | null = null

export function getSupabaseClient() {
  if (supabaseSingleton) return supabaseSingleton
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    // Return a dummy object to avoid runtime crashes when envs are missing in preview
    // You can wire this to real Supabase once envs are set.
    // @ts-expect-error stub
    return {}
  }
  supabaseSingleton = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  return supabaseSingleton
}
