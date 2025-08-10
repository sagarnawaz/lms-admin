import { NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"
import { getAuth, requireRole } from "@/lib/auth/token"

export async function GET(req: Request) {
  const auth = await getAuth()
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const supabase = getSupabaseServer()

  const { searchParams } = new URL(req.url)
  const q = (searchParams.get("search") || "").trim()
  const chapterId = searchParams.get("chapterId")
  const subjectId = searchParams.get("subjectId")

  let query = supabase.from("topics").select("*").order("created_at", { ascending: false })
  if (chapterId) query = query.eq("chapter_id", Number(chapterId))
  if (subjectId) {
    // filter by subject via chapters
    // We can fetch chapters first, but simpler approach: return all and let client filter;
    // however we'll do a subquery-style filter by pulling chapter ids server-side.
    const { data: chaps } = await supabase.from("chapters").select("id").eq("subject_id", Number(subjectId))
    const ids = (chaps || []).map((c) => c.id)
    if (ids.length) query = query.in("chapter_id", ids)
    else return NextResponse.json([])
  }
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const mapped = (data || []).map((t: any) => ({ ...t, index: t.index_num }))
  return NextResponse.json(mapped)
}

export async function POST(req: Request) {
  const auth = await getAuth()
  if (!requireRole("instructor")(auth)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const supabase = getSupabaseServer()

  const contentType = req.headers.get("content-type") || ""
  let title = ""
  let description = ""
  let chapter_id = 0
  let index_num: number | null = null

  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData()
    title = String(form.get("title") || "")
    description = String(form.get("description") || "")
    chapter_id = Number(form.get("chapterId") || 0)
    index_num = form.get("index") != null ? Number(form.get("index")) : null
  } else {
    const body = await req.json().catch(() => ({}) as any)
    title = String(body.title || "")
    description = String(body.description || "")
    chapter_id = Number(body.chapterId || 0)
    index_num = body.index != null ? Number(body.index) : null
  }

  if (!chapter_id) return NextResponse.json({ error: "Invalid chapterId" }, { status: 400 })

  const { data, error } = await supabase
    .from("topics")
    .insert([{ title, description, chapter_id, index_num }])
    .select("*")
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  const row = Array.isArray(data) ? data[0] : data
  return NextResponse.json({ ...row, index: row.index_num }, { status: 201 })
}
