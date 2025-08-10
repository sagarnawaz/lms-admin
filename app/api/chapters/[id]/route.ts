import { NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"
import { getAuth, requireRole } from "@/lib/auth/token"

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const auth = await getAuth()
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const supabase = getSupabaseServer()
  const { data, error } = await supabase.from("chapters").select("*").eq("id", Number(params.id)).single()
  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json({ ...data, index: (data as any).index_num })
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const auth = await getAuth()
  if (!requireRole("instructor")(auth)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const supabase = getSupabaseServer()
  const id = Number(params.id)
  const patch: any = {}

  const contentType = req.headers.get("content-type") || ""
  if (contentType.includes("multipart/form-data")) {
    const form = await req.formData()
    if (form.has("title")) patch.title = String(form.get("title") || "")
    if (form.has("description")) patch.description = String(form.get("description") || "")
    if (form.has("subjectId")) patch.subject_id = Number(form.get("subjectId") || 0)
    if (form.has("index")) patch.index_num = Number(form.get("index") || 0)
    if (form.has("thumbnail")) {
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
        patch.thumbnail_url = data.publicUrl
      }
    }
  } else {
    const body = await req.json().catch(() => ({}) as any)
    if (body.title !== undefined) patch.title = body.title
    if (body.description !== undefined) patch.description = body.description
    if (body.subjectId !== undefined) patch.subject_id = body.subjectId
    if (body.index !== undefined) patch.index_num = body.index
  }

  const { data, error } = await supabase.from("chapters").update(patch).eq("id", id).select("*").single()
  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json({ ...data, index: (data as any).index_num })
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const auth = await getAuth()
  if (!auth || !requireRole("admin")(auth)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const supabase = getSupabaseServer()
  const { error } = await supabase.from("chapters").delete().eq("id", Number(params.id))
  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json({ ok: true })
}
