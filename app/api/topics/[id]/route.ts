import { NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"
import { getAuth, requireRole } from "@/lib/auth/token"

export async function GET(_: Request, { params }: { params: { id: string } }) {
  const auth = await getAuth()
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const supabase = getSupabaseServer()
  const { data, error } = await supabase.from("topics").select("*").eq("id", Number(params.id)).single()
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
    if (form.has("index")) patch.index_num = Number(form.get("index") || 0)
    if (form.has("chapterId")) patch.chapter_id = Number(form.get("chapterId") || 0)
  } else {
    const body = await req.json().catch(() => ({}) as any)
    if (body.title !== undefined) patch.title = body.title
    if (body.description !== undefined) patch.description = body.description
    if (body.index !== undefined) patch.index_num = body.index
    if (body.chapterId !== undefined) patch.chapter_id = body.chapterId
  }

  const { data, error } = await supabase.from("topics").update(patch).eq("id", id).select("*").single()
  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json({ ...data, index: (data as any).index_num })
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const auth = await getAuth()
  if (!auth || !requireRole("admin")(auth)) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  const supabase = getSupabaseServer()
  const { error } = await supabase.from("topics").delete().eq("id", Number(params.id))
  if (error) return NextResponse.json({ error: error.message }, { status: 404 })
  return NextResponse.json({ ok: true })
}
