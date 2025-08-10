import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function POST(req: Request) {
  const cookieStore = await cookies()
  cookieStore.set("auth-token", "", { path: "/", httpOnly: true, maxAge: 0 })
  cookieStore.set("user-name", "", { path: "/", httpOnly: true, maxAge: 0 })
  cookieStore.set("user-email", "", { path: "/", httpOnly: true, maxAge: 0 })
  cookieStore.set("user-role", "", { path: "/", httpOnly: true, maxAge: 0 })
  // Redirect back to login after logout so the UI navigates away from the API route
  return NextResponse.redirect(new URL("/login", req.url), 303)
}
