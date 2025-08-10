import { NextResponse } from "next/server"
import { getSupabaseServer } from "@/lib/supabase/server"

export async function GET() {
  try {
    const supabase = getSupabaseServer()
    const [tracks, subjects, chapters, topics] = await Promise.all([
      supabase.from("tracks").select("id", { count: "exact", head: true }),
      supabase.from("subjects").select("id", { count: "exact", head: true }),
      supabase.from("chapters").select("id", { count: "exact", head: true }),
      supabase.from("topics").select("id", { count: "exact", head: true }),
    ])
    return NextResponse.json({
      ok: true,
      counts: {
        Tracks: tracks.count || 0,
        Subjects: subjects.count || 0,
        Chapters: chapters.count || 0,
        Topics: topics.count || 0,
        Exams: 0,
        Questions: 0,
      },
    })
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Failed" }, { status: 500 })
  }
}


