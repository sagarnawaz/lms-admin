import ChaptersClient from "@/components/resources/chapters-client"

export const dynamic = "force-dynamic"

export default function ChaptersPage() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">Chapters</h1>
      </div>
      <ChaptersClient />
    </section>
  )
}
