export default function ExamsPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-xl font-semibold text-foreground">Exams</h1>
      <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
        <li>{"Track Exams: assign to Track & Subject, type: Chapter-wise or Grand Test"}</li>
        <li>{"University Exams: associate with University, Track & Subject"}</li>
      </ul>
      <p className="text-sm text-muted-foreground">
        {
          "Endpoints example: /api/proxy/exams/ and /api/proxy/university-exams/. Follow Tracks UI pattern with an exam type select."
        }
      </p>
    </section>
  )
}
