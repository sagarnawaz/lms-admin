import { NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"
import { getAuth } from "@/lib/auth/token"

async function ensureBucket() {
  const supabase = getSupabaseServer()
  // Try to create a public bucket named "media" (ignore if exists)
  await supabase.storage.createBucket("media", { public: true }).catch(() => {})
}

export async function POST(req: Request) {
  const auth = await getAuth()
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const contentType = req.headers.get("content-type") || ""
  if (!contentType.includes("multipart/form-data")) {
    return NextResponse.json({ error: "Expected multipart/form-data" }, { status: 400 })
  }

  const form = await req.formData()
  const file = form.get("file")
  const folder = String(form.get("folder") || "uploads")

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 })
  }

  try {
    await ensureBucket()
    const supabase = getSupabaseServer()
    const ext = file.name.split(".").pop() || "bin"
    const path = `${folder}/${crypto.randomUUID()}.${ext}`

    const { error: uploadError } = await supabase.storage.from("media").upload(path, file, {
      contentType: file.type || "application/octet-stream",
      upsert: false,
    })
    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 500 })
    }

    const { data } = supabase.storage.from("media").getPublicUrl(path)
    return NextResponse.json({ ok: true, path, url: data.publicUrl })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || "Upload failed" }, { status: 500 })
  }
}
