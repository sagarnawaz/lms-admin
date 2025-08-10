import TopicsClient from "@/components/resources/topics-client"

export const dynamic = "force-dynamic"

export default function TopicsPage() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">Topics</h1>
      </div>
      <TopicsClient />
    </section>
  )
}
