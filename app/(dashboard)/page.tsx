import { Suspense } from "react"
import { cookies } from "next/headers"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import OverviewCharts from "@/components/overview-charts"
import { getSupabaseServer } from "@/lib/supabase/server"
 

async function getCounts() {
  // Prefer querying Supabase directly for accurate counts
  try {
    const supabase = getSupabaseServer()
    const [tracks, subjects, chapters, topics] = await Promise.all([
      supabase.from("tracks").select("id", { count: "exact", head: true }),
      supabase.from("subjects").select("id", { count: "exact", head: true }),
      supabase.from("chapters").select("id", { count: "exact", head: true }),
      supabase.from("topics").select("id", { count: "exact", head: true }),
    ])
    return {
      Tracks: tracks.count || 0,
      Subjects: subjects.count || 0,
      Chapters: chapters.count || 0,
      Topics: topics.count || 0,
      Exams: 0,
      Questions: 0,
    } as Record<string, number>
  } catch {}

  try {
  const endpoints = [
    ["Tracks", "/api/tracks/"],
    ["Subjects", "/api/subjects/"],
    ["Chapters", "/api/chapters/"],
    ["Topics", "/api/topics/"],
    ["Exams", "/api/exams/"],
    ["Questions", "/api/questions/"],
  ] as const
    const cookieStore = await cookies()
    const cookieHeader = cookieStore.getAll().map(({ name, value }) => `${name}=${value}`).join("; ")
    async function fetchCount(urls: string[]) {
      for (const url of urls) {
        try {
          const res = await fetch(url, { cache: "no-store", headers: { cookie: cookieHeader } })
          if (!res.ok) continue
          const data = await res.json()
          return Array.isArray(data) ? data.length : (data?.count ?? 0)
        } catch {}
      }
      return 0
    }
  const results = await Promise.all(
    endpoints.map(async ([key, url]) => {
        const urls = key === "Exams" || key === "Questions" ? [url, `/api/proxy/${key.toLowerCase()}/`] : [url]
        const count = await fetchCount(urls)
        return [key, count] as const
    }),
  )
  return Object.fromEntries(results) as Record<string, number>
  } catch {}
  return { Tracks: 0, Subjects: 0, Chapters: 0, Topics: 0, Exams: 0, Questions: 0 }
}

export const dynamic = "force-dynamic"

async function getRecent() {
  // Try Supabase first for recent lists; fallback to API endpoints
  try {
    const res = await fetch("/api/subjects/", { cache: "no-store" })
    const resCh = await fetch("/api/chapters/", { cache: "no-store" })
    if (res.ok && resCh.ok) {
      const subjects = await res.json()
      const chapters = await resCh.json()
      const recentSubjects = (Array.isArray(subjects) ? subjects : subjects?.results || [])
        .sort((a: any, b: any) => new Date(b.updated_at || b.updatedAt || 0).valueOf() - new Date(a.updated_at || a.updatedAt || 0).valueOf())
        .slice(0, 3)
      const recentChapter = (Array.isArray(chapters) ? chapters : chapters?.results || [])
        .sort((a: any, b: any) => new Date(b.updated_at || b.updatedAt || 0).valueOf() - new Date(a.updated_at || a.updatedAt || 0).valueOf())[0]
      return { recentSubjects, recentChapter }
    }
  } catch {}
  return { recentSubjects: [], recentChapter: null as any }
}

export default async function DashboardPage() {
  const counts = await getCounts()
  const { recentSubjects, recentChapter } = await getRecent()
  const items = [
    { label: "Tracks", value: counts["Tracks"] ?? 0 },
    { label: "Subjects", value: counts["Subjects"] ?? 0 },
    { label: "Chapters", value: counts["Chapters"] ?? 0 },
    { label: "Topics", value: counts["Topics"] ?? 0 },
    { label: "Exams", value: counts["Exams"] ?? 0 },
    { label: "Questions", value: counts["Questions"] ?? 0 },
  ]

  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Overview</h1>
      </div>
      <Suspense>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {items.map((item) => (
            <Card key={item.label} className="border bg-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-muted-foreground">{item.label}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-3xl font-bold text-secondary">{item.value}</div>
                {item.label === "Tracks" && (
                  <Progress value={Math.min(100, item.value * 10)} className="h-2" />
                )}
                {item.label === "Subjects" && recentSubjects?.length > 0 && (
                  <ul className="text-xs text-muted-foreground space-y-1">
                    {recentSubjects.map((s: any) => (
                      <li key={s.id} className="truncate">{s.title}</li>
                    ))}
                  </ul>
                )}
                {item.label === "Chapters" && recentChapter && (
                  <div className="text-xs text-muted-foreground truncate">
                    Recently updated: <span className="text-foreground font-medium">{recentChapter.title}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </Suspense>

      {/* Charts & Activity */}
      <OverviewCharts tracksCount={items[0].value} subjectsCount={items[1].value} />
    </section>
  )
}
