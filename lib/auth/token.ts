import { SignJWT, jwtVerify } from "jose"
import { cookies } from "next/headers"
import type { User } from "@/lib/db"

const SECRET = new TextEncoder().encode(process.env.JWT_SECRET || "dev-secret-change-me")

export type JwtClaims = {
  sub: string
  email: string
  name?: string
  role: "admin" | "instructor"
}

export async function issueToken(user: User) {
  const token = await new SignJWT({
    email: user.email,
    name: user.name,
    role: user.role,
  } as Omit<JwtClaims, "sub">)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(SECRET)

  const cookieStore = await cookies()
  cookieStore.set("auth-token", token, {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    // Only mark secure in production so cookies work over HTTP during local dev
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  })

  // Optionally surface some display-only fields (still httpOnly)
  cookieStore.set("user-name", user.name, { httpOnly: true, path: "/" })
  cookieStore.set("user-email", user.email, { httpOnly: true, path: "/" })
  cookieStore.set("user-role", user.role, { httpOnly: true, path: "/" })

  return token
}

export async function verifyToken(token: string) {
  const { payload } = await jwtVerify(token, SECRET)
  const claims: JwtClaims = {
    sub: String(payload.sub || ""),
    email: String(payload.email || ""),
    name: typeof payload.name === "string" ? payload.name : undefined,
    role: (payload.role as any) || "instructor",
  }
  return claims
}

export async function getAuth() {
  const cookieStore = await cookies()
  const token = cookieStore.get("auth-token")?.value
  if (!token) return null
  try {
    const claims = await verifyToken(token)
    return claims
  } catch {
    return null
  }
}

export function requireRole(role: "admin" | "instructor") {
  return (claims: JwtClaims | null) => {
    if (!claims) return false
    if (role === "admin") return claims.role === "admin"
    return claims.role === "admin" || claims.role === "instructor"
  }
}
