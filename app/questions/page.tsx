"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type Choice = { id: string; text: string; correct: boolean; asset?: File | null; preview?: string | null }

export default function QuestionsPage() {
  const { toast } = useToast()
  const [open, setOpen] = useState(false)
  const [stem, setStem] = useState("")
  const [stemImage, setStemImage] = useState<File | null>(null)
  const [stemPreview, setStemPreview] = useState<string | null>(null)
  const [marks, setMarks] = useState<number>(1)
  const [choices, setChoices] = useState<Choice[]>([
    { id: crypto.randomUUID(), text: "", correct: false },
    { id: crypto.randomUUID(), text: "", correct: false },
  ])

  function setChoice(id: string, patch: Partial<Choice>) {
    setChoices((rows) => rows.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }

  async function onSave() {
    const fd = new FormData()
    fd.append("text", stem)
    fd.append("marks", String(marks))
    if (stemImage) fd.append("image", stemImage)
    choices.forEach((c, i) => {
      fd.append(`choices[${i}][text]`, c.text)
      fd.append(`choices[${i}][correct]`, String(c.correct))
      if (c.asset) fd.append(`choices[${i}][asset]`, c.asset)
    })

    try {
      const res = await fetch("/api/proxy/questions/", { method: "POST", body: fd })
      if (!res.ok) throw new Error(await res.text())
      toast({ title: "Question saved" })
      setOpen(false)
    } catch (e: any) {
      toast({ title: "Save failed", description: e?.message || "Unable to save", variant: "destructive" })
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-foreground">Questions</h1>
        <Button onClick={() => setOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> New Question
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Question</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="space-y-2">
              <Label>Question Text</Label>
              <Input value={stem} onChange={(e) => setStem(e.target.value)} placeholder="Enter question text..." />
            </div>
            <div className="flex gap-4">
              <div className="space-y-2">
                <Label>Image (optional)</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null
                    setStemImage(f)
                    setStemPreview(f ? URL.createObjectURL(f) : null)
                  }}
                />
              </div>
              {stemPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={stemPreview || "/placeholder.svg"}
                  alt="Preview"
                  className="h-20 w-32 object-cover rounded border"
                />
              ) : null}
              <div className="flex-1" />
              <div className="space-y-2 w-24">
                <Label>Marks</Label>
                <Input type="number" min={1} value={marks} onChange={(e) => setMarks(Number(e.target.value))} />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Choices</Label>
              <div className="space-y-2">
                {choices.map((c, idx) => (
                  <div key={c.id} className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
                    <input
                      id={`correct-${c.id}`}
                      type="checkbox"
                      className="h-4 w-4 accent-emerald-600"
                      checked={c.correct}
                      onChange={(e) => setChoice(c.id, { correct: e.target.checked })}
                      aria-label="Mark correct"
                    />
                    <Input
                      value={c.text}
                      onChange={(e) => setChoice(c.id, { text: e.target.value })}
                      placeholder={`Choice ${idx + 1}`}
                    />
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const f = e.target.files?.[0] || null
                        setChoice(c.id, { asset: f, preview: f ? URL.createObjectURL(f) : null })
                      }}
                    />
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setChoices((rows) => [...rows, { id: crypto.randomUUID(), text: "", correct: false }])}
                >
                  Add Choice
                </Button>
                {choices.length > 2 && (
                  <Button variant="outline" onClick={() => setChoices((rows) => rows.slice(0, -1))}>
                    Remove Last
                  </Button>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={onSave}>Save</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  )
}
