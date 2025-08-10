import SubjectsClient from "@/components/resources/subjects-client"

export const dynamic = "force-dynamic"

export default function SubjectsPage() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">Subjects</h1>
      </div>
      <SubjectsClient />
    </section>
  )
}
