"use server"

import { db } from "@/lib/db"
import { issueToken } from "@/lib/auth/token"

type LoginResult =
  | { ok: true; user: { email: string; name: string; role: "admin" | "instructor" } }
  | {
      ok: false
      message?: string
    }

export async function login(formData: FormData): Promise<LoginResult> {
  const email = String(formData.get("email") || "")
  const password = String(formData.get("password") || "")

  const user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
  if (!user) {
    return { ok: false, message: "Invalid credentials" }
  }

  await issueToken(user)

  return { ok: true, user: { email: user.email, name: user.name, role: user.role } }
}
