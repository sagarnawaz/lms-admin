export default function NotesPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold text-foreground">Notes</h1>
      <p className="text-sm text-muted-foreground">
        {"Allow PDF upload and preview metadata. Endpoint suggestion: /api/proxy/notes/"}
      </p>
    </section>
  )
}
