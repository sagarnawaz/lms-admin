import { NextResponse } from "next/server"
import { getAuth } from "@/lib/auth/token"

export async function GET() {
  const auth = await getAuth()
  if (!auth) return NextResponse.json({ ok: false }, { status: 401 })

  let user: any = undefined
  if (process.env.API_BASE_URL) {
    try {
      const res = await fetch(`${process.env.API_BASE_URL}/auth/me/`, {
        headers: {
          Authorization: `${process.env.AUTH_SCHEME || "Bearer"} ${auth.token}`,
        },
        cache: "no-store",
      })
      if (res.ok) {
        user = await res.json()
      }
    } catch {}
  }
  // Fallback to cookie info if /me is not available
  if (!user) {
    user = {
      name: auth.name || "User",
      email: auth.email || "",
      role: auth.role || "instructor",
    }
  }

  return NextResponse.json({ ok: true, user })
}
