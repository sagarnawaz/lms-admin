import { NextResponse } from "next/server"
import { getAuth } from "@/lib/auth/token"

export async function GET() {
  const auth = await getAuth()
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  return NextResponse.json([])
}
