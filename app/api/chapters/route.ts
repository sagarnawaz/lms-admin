import { NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"
import { getAuth, requireRole } from "@/lib/auth/token"

export async function GET(req: Request) {
  const auth = await getAuth()
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const supabase = getSupabaseServer()

  const { searchParams } = new URL(req.url)
  const q = (searchParams.get("search") || "").trim()
  const subjectId = searchParams.get("subjectId")

  let query = supabase.from("chapters").select("*").order("created_at", { ascending: false })
  if (subjectId) query = query.eq("subject_id", Number(subjectId))
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  // Map index_num to index for UI convenience
  const mapped = (data || []).map((c: any) => ({ ...c, index: c.index_num }))
  return NextResponse.json(mapped)
}

export async function POST(req: Request) {
  const auth = await getAuth()
  if (!requireRole("instructor")(auth)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const supabase = getSupabaseServer()

  const contentType = req.headers.get("content-type") || ""
  let title = ""
  let description = ""
  let subject_id = 0
  let index_num: number | null = null
  let thumbnail_url: string | undefined

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData()
    title = String(form.get("title") || "")
    description = String(form.get("description") || "")
    subject_id = Number(form.get("subjectId") || 0)
    index_num = form.get("index") != null ? Number(form.get("index")) : null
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
    subject_id = Number(body.subjectId || 0)
    index_num = body.index != null ? Number(body.index) : null
  }

  if (!subject_id) return NextResponse.json({ error: "Invalid subjectId" }, { status: 400 })

  const { data, error } = await supabase
    .from("chapters")
    .insert([{ title, description, subject_id, index_num, thumbnail_url }])
    .select("*")
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const row = Array.isArray(data) ? data[0] : data
  return NextResponse.json({ ...row, index: row.index_num }, { status: 201 })
}
