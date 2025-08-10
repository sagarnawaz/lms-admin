import TracksClient from "@/components/resources/tracks-client"

export const dynamic = "force-dynamic"

export default async function TracksPage() {
  // Server Component can render a client component that calls our API proxy for data.
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">Tracks</h1>
      </div>
      <TracksClient />
    </section>
  )
}
