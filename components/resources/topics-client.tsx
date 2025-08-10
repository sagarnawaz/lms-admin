"use client"

import type React from "react"

import { useEffect, useMemo, useState, useTransition } from "react"
import { Plus, Search, Trash2, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { ConfirmDialog } from "@/components/util/confirm-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Subject = { id: number; title: string }
type Chapter = { id: number; subjectId: number; title: string }
type Topic = { id: number; chapterId: number; title: string; index?: number; description?: string }

async function fetchSubjects(): Promise<Subject[]> {
  const res = await fetch("/api/subjects/", { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch subjects")
  return res.json()
}

async function fetchChapters(subjectId?: number): Promise<Chapter[]> {
  const u = new URL("/api/chapters/", window.location.origin)
  if (subjectId) u.searchParams.set("subjectId", String(subjectId))
  const res = await fetch(u.toString(), { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch chapters")
  return res.json()
}

async function listTopics(search: string, chapterId?: number, subjectId?: number) {
  const u = new URL("/api/topics/", window.location.origin)
  if (search) u.searchParams.set("search", search)
  if (chapterId) u.searchParams.set("chapterId", String(chapterId))
  if (subjectId) u.searchParams.set("subjectId", String(subjectId))
  const res = await fetch(u.toString(), { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch topics")
  return res.json()
}

async function createOrUpdate(topic?: Topic, payload?: FormData) {
  const base = "/api/topics/"
  const url = topic ? `${base}${topic.id}/` : base
  const method = topic ? "PUT" : "POST"
  const res = await fetch(url, { method, body: payload })
  if (!res.ok) throw new Error(await res.text())
}

async function removeTopic(id: number) {
  const res = await fetch(`/api/topics/${id}/`, { method: "DELETE" })
  if (!res.ok) throw new Error("Delete failed")
}

export default function TopicsClient() {
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [filterSubjectId, setFilterSubjectId] = useState<number | undefined>(undefined)
  const [filterChapterId, setFilterChapterId] = useState<number | undefined>(undefined)

  const [search, setSearch] = useState("")
  const [rows, setRows] = useState<Topic[]>([])

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Topic | null>(null)
  const [form, setForm] = useState<{ title: string; description: string; chapterId?: number; index?: number }>({
    title: "",
    description: "",
    chapterId: undefined,
    index: undefined,
  })

  const chapterMap = useMemo(() => {
    const m = new Map<number, Chapter>()
    chapters.forEach((c) => m.set(c.id, c))
    return m
  }, [chapters])

  async function load() {
    try {
      const [subs, chaps, topics] = await Promise.all([
        fetchSubjects(),
        fetchChapters(filterSubjectId),
        listTopics(search, filterChapterId, filterSubjectId),
      ])
      setSubjects(subs)
      setChapters(chaps)
      setRows(Array.isArray(topics) ? topics : topics?.results || [])
    } catch (e: any) {
      toast({ title: "Error", description: e?.message || "Failed to load", variant: "destructive" })
    }
  }

  useEffect(() => {
    let active = true
    startTransition(async () => {
      if (!active) return
      await load()
    })
    return () => {
      active = false
    }
  }, [search, filterSubjectId, filterChapterId])

  function onSubjectFilterChange(v: string) {
    const id = v === "all" ? undefined : Number(v)
    setFilterSubjectId(id)
    setFilterChapterId(undefined)
  }

  function resetForm() {
    setForm({ title: "", description: "", chapterId: undefined, index: undefined })
    setEditing(null)
  }

  function openCreate() {
    resetForm()
    setOpen(true)
  }

  function openEdit(row: Topic) {
    setEditing(row)
    setForm({ title: row.title || "", description: row.description || "", chapterId: row.chapterId, index: row.index })
    setOpen(true)
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData()
    fd.append("title", form.title)
    fd.append("description", form.description)
    if (form.chapterId) fd.append("chapterId", String(form.chapterId))
    if (form.index != null) fd.append("index", String(form.index))

    startTransition(async () => {
      try {
        await createOrUpdate(editing ?? undefined, fd)
        toast({ title: "Saved", description: "Topic saved successfully" })
        setOpen(false)
        resetForm()
        await load()
      } catch (e: any) {
        toast({ title: "Save failed", description: e?.message || "Unable to save", variant: "destructive" })
      }
    })
  }

  function onDelete(id: number) {
    startTransition(async () => {
      try {
        await removeTopic(id)
        toast({ title: "Deleted", description: "Topic removed" })
        await load()
      } catch (e: any) {
        toast({ title: "Delete failed", description: e?.message || "Unable to delete", variant: "destructive" })
      }
    })
  }

  // Chapters filtered by selected subject when present
  const chapterOptions = useMemo(() => {
    if (!filterSubjectId) return chapters
    return chapters.filter((c) => c.subjectId === filterSubjectId)
  }, [chapters, filterSubjectId])

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search topics..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={filterSubjectId ? String(filterSubjectId) : "all"} onValueChange={onSubjectFilterChange}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by Subject" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Subjects</SelectItem>
            {subjects.map((s) => (
              <SelectItem key={s.id} value={String(s.id)}>
                {s.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={filterChapterId ? String(filterChapterId) : "all"}
          onValueChange={(v) => setFilterChapterId(v === "all" ? undefined : Number(v))}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Filter by Chapter" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Chapters</SelectItem>
            {chapterOptions.map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>
                {c.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={openCreate} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          New Topic
        </Button>
      </div>

      <div className="border rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Chapter</TableHead>
              <TableHead>Index</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[140px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const chapter = chapterMap.get(r.chapterId)
              return (
                <TableRow key={r.id}>
                  <TableCell className="font-medium">{r.title}</TableCell>
                  <TableCell className="text-muted-foreground">{chapter?.title || "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{r.index ?? "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{r.description || "-"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(r)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <ConfirmDialog
                        title="Delete topic?"
                        description="This action cannot be undone."
                        onConfirm={() => onDelete(r.id)}
                      >
                        <Button size="sm" variant="destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </ConfirmDialog>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  No topics found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Topic" : "Create Topic"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
                required
                placeholder={'e.g. "Slope-Intercept Form"'}
              />
            </div>
            <div className="space-y-2">
              <Label>Subject</Label>
              <Select
                value={filterSubjectId ? String(filterSubjectId) : "all"}
                onValueChange={(v) => {
                  const sid = v === "all" ? undefined : Number(v)
                  setFilterSubjectId(sid)
                  setForm((s) => ({
                    ...s,
                    // if subject changes, reset chapter until chosen
                    chapterId: undefined,
                  }))
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select subject (optional filter)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Select Subject</SelectItem>
                  {subjects.map((s) => (
                    <SelectItem key={s.id} value={String(s.id)}>
                      {s.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Chapter</Label>
              <Select
                value={form.chapterId ? String(form.chapterId) : "all"}
                onValueChange={(v) => setForm((s) => ({ ...s, chapterId: v === "all" ? undefined : Number(v) }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a chapter" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Select Chapter</SelectItem>
                  {chapterOptions.map((c) => (
                    <SelectItem key={c.id} value={String(c.id)}>
                      {c.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="index">Index</Label>
                <Input
                  id="index"
                  type="number"
                  min={0}
                  value={form.index ?? ""}
                  onChange={(e) =>
                    setForm((s) => ({ ...s, index: e.target.value === "" ? undefined : Number(e.target.value) }))
                  }
                  placeholder="Optional ordering"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm((s) => ({ ...s, description: e.target.value }))}
                  placeholder="Optional"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || form.chapterId === undefined}>
                {isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
