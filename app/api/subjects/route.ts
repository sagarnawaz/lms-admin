import { NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"
import { getAuth, requireRole } from "@/lib/auth/token"

export async function GET(req: Request) {
  const auth = await getAuth()
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const supabase = getSupabaseServer()

  const { searchParams } = new URL(req.url)
  const q = (searchParams.get("search") || "").trim()
  const trackId = searchParams.get("trackId")

  let query = supabase.from("subjects").select("*").order("created_at", { ascending: false })
  if (trackId) query = query.eq("track_id", Number(trackId))
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function POST(req: Request) {
  const auth = await getAuth()
  if (!requireRole("instructor")(auth)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const supabase = getSupabaseServer()

  const contentType = req.headers.get("content-type") || ""
  let title = ""
  let description = ""
  let track_id = 0
  let thumbnail_url: string | undefined = undefined

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData()
    title = String(form.get("title") || "")
    description = String(form.get("description") || "")
    track_id = Number(form.get("trackId") || 0)
    const file = form.get("thumbnail")
    if (file && file instanceof File && file.size > 0) {
      await supabase.storage.createBucket("media", { public: true }).catch(() => {})
      const ext = file.name.split(".").pop() || "bin"
      const path = `thumbnails/${crypto.randomUUID()}.${ext}`
      const { error: uploadError } = await supabase.storage.from("media").upload(path, file, {
        contentType: file.type || "application/octet-stream",
      })
      if (uploadError) return NextResponse.json({ error: uploadError.message }, { status: 500 })
      const { data } = supabase.storage.from("media").getPublicUrl(path)
      thumbnail_url = data.publicUrl
    }
  } else {
    const body = await req.json().catch(() => ({}) as any)
    title = String(body.title || "")
    description = String(body.description || "")
    track_id = Number(body.trackId || 0)
  }

  if (!track_id) return NextResponse.json({ error: "Invalid trackId" }, { status: 400 })

  const { data, error } = await supabase
    .from("subjects")
    .insert([{ title, description, track_id, thumbnail_url }])
    .select("*")
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(Array.isArray(data) ? data[0] : data, { status: 201 })
}
