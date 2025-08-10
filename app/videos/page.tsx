export default function VideosPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold text-foreground">Videos</h1>
      <p className="text-sm text-muted-foreground">
        {"Upload recorded lectures with preview before saving. Endpoint suggestion: /api/proxy/videos/"}
      </p>
    </section>
  )
}
