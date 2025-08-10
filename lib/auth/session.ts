import { cookies } from "next/headers"
import { verifyToken } from "@/lib/auth/token"

export async function getSession(): Promise<{ ok: boolean; user?: any }> {
  // Server-side: read cookie directly to avoid losing auth headers on internal fetch
  if (typeof window === "undefined") {
    try {
      const cookieStore = await cookies()
      const token = cookieStore.get("auth-token")?.value
      if (!token) return { ok: false }
      const claims = await verifyToken(token)
      const user = {
        name: cookieStore.get("user-name")?.value || claims.name || "User",
        email: cookieStore.get("user-email")?.value || claims.email || "",
        role: claims.role || "instructor",
      }
      return { ok: true, user }
    } catch {
      return { ok: false }
    }
  }

  // Client-side fallback: call the API
  try {
    const res = await fetch("/api/auth/session", { cache: "no-store" })
    if (!res.ok) return { ok: false }
    return res.json()
  } catch {
    return { ok: false }
  }
}
