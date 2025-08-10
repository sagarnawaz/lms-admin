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
import { cn } from "@/lib/utils"

type Subject = { id: number; title: string; trackId: number }
type Chapter = {
  id: number
  subjectId: number
  title: string
  index?: number
  description?: string
  thumbnail_url?: string
}

async function fetchSubjects(): Promise<Subject[]> {
  const res = await fetch("/api/subjects/", { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch subjects")
  return res.json()
}

async function listChapters(search: string, subjectId?: number) {
  const u = new URL("/api/chapters/", window.location.origin)
  if (search) u.searchParams.set("search", search)
  if (subjectId) u.searchParams.set("subjectId", String(subjectId))
  const res = await fetch(u.toString(), { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch chapters")
  return res.json()
}

async function createOrUpdate(chapter?: Chapter, payload?: FormData) {
  const base = "/api/chapters/"
  const url = chapter ? `${base}${chapter.id}/` : base
  const method = chapter ? "PUT" : "POST"
  const res = await fetch(url, { method, body: payload })
  if (!res.ok) throw new Error(await res.text())
}

async function removeChapter(id: number) {
  const res = await fetch(`/api/chapters/${id}/`, { method: "DELETE" })
  if (!res.ok) throw new Error("Delete failed")
}

export default function ChaptersClient() {
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [filterSubjectId, setFilterSubjectId] = useState<number | undefined>(undefined)
  const [search, setSearch] = useState("")
  const [rows, setRows] = useState<Chapter[]>([])

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Chapter | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [form, setForm] = useState<{
    title: string
    description: string
    subjectId?: number
    index?: number
    thumbnail?: File | null
  }>({
    title: "",
    description: "",
    subjectId: undefined,
    index: undefined,
    thumbnail: null,
  })

  const subjectsMap = useMemo(() => {
    const m = new Map<number, Subject>()
    subjects.forEach((s) => m.set(s.id, s))
    return m
  }, [subjects])

  function resetForm() {
    setForm({ title: "", description: "", subjectId: undefined, index: undefined, thumbnail: null })
    setPreview(null)
    setEditing(null)
  }

  function onFileChange(file?: File | null) {
    setForm((s) => ({ ...s, thumbnail: file || null }))
    setPreview(file ? URL.createObjectURL(file) : null)
  }

  function openCreate() {
    resetForm()
    setOpen(true)
  }

  function openEdit(row: Chapter) {
    setEditing(row)
    setForm({
      title: row.title || "",
      description: row.description || "",
      subjectId: row.subjectId,
      index: row.index,
      thumbnail: null,
    })
    setPreview(row.thumbnail_url || null)
    setOpen(true)
  }

  async function load() {
    try {
      const [chaps, subs] = await Promise.all([listChapters(search, filterSubjectId), fetchSubjects()])
      setRows(Array.isArray(chaps) ? chaps : chaps?.results || [])
      setSubjects(subs)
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
  }, [search, filterSubjectId])

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData()
    fd.append("title", form.title)
    fd.append("description", form.description)
    if (form.subjectId) fd.append("subjectId", String(form.subjectId))
    if (form.index != null) fd.append("index", String(form.index))
    if (form.thumbnail) fd.append("thumbnail", form.thumbnail)

    startTransition(async () => {
      try {
        await createOrUpdate(editing ?? undefined, fd)
        toast({ title: "Saved", description: "Chapter saved successfully" })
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
        await removeChapter(id)
        toast({ title: "Deleted", description: "Chapter removed" })
        await load()
      } catch (e: any) {
        toast({ title: "Delete failed", description: e?.message || "Unable to delete", variant: "destructive" })
      }
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search chapters..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={filterSubjectId ? String(filterSubjectId) : "all"}
          onValueChange={(v) => setFilterSubjectId(v === "all" ? undefined : Number(v))}
        >
          <SelectTrigger className="w-[260px]">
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
        <Button onClick={openCreate} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          New Chapter
        </Button>
      </div>

      <div className="border rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Thumb</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Subject</TableHead>
              <TableHead>Index</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[140px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const subject = subjectsMap.get(r.subjectId)
              return (
                <TableRow key={r.id}>
                  <TableCell>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.thumbnail_url || "/placeholder.svg?height=48&width=48&query=chapter%20thumbnail"}
                      alt={`${r.title} thumbnail`}
                      width={48}
                      height={48}
                      className="rounded object-cover aspect-square"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{r.title}</TableCell>
                  <TableCell className="text-muted-foreground">{subject?.title || "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{r.index ?? "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{r.description || "-"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(r)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <ConfirmDialog
                        title="Delete chapter?"
                        description="This action will also remove its topics."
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
                <TableCell colSpan={6} className="text-center text-muted-foreground">
                  No chapters found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Chapter" : "Create Chapter"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
                required
                placeholder={'e.g. "Linear Equations"'}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="subject">Subject</Label>
              <Select
                value={form.subjectId ? String(form.subjectId) : "all"}
                onValueChange={(v) => setForm((s) => ({ ...s, subjectId: v === "all" ? undefined : Number(v) }))}
              >
                <SelectTrigger id="subject">
                  <SelectValue placeholder="Select a subject" />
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
            <div className="space-y-2">
              <Label>Thumbnail</Label>
              <FileField previewUrl={preview} onChange={(f) => onFileChange(f)} accept="image/*" />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || form.subjectId === undefined}>
                {isPending ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function FileField({
  accept,
  onChange,
  previewUrl,
}: {
  accept?: string
  onChange: (file?: File | null) => void
  previewUrl?: string | null
}) {
  return (
    <div className={cn("grid gap-2")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={previewUrl || "/placeholder.svg?height=90&width=160&query=thumbnail%20preview"}
        alt="Preview"
        width={160}
        height={90}
        className="rounded border object-cover"
      />
      <Input type="file" accept={accept} onChange={(e) => onChange(e.target.files?.[0] || null)} />
    </div>
  )
}
