"use client"

import type React from "react"

import { useEffect, useState, useTransition } from "react"
import { Plus, Search, Trash2, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { ConfirmDialog } from "@/components/util/confirm-dialog"
import { cn } from "@/lib/utils"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

type Track = { id: number; title: string }
type Subject = {
  id: number
  trackId: number
  title: string
  description?: string
  thumbnail_url?: string
}

async function fetchTracks(): Promise<Track[]> {
  const res = await fetch("/api/tracks/", { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch tracks")
  return res.json()
}

async function listSubjects(search: string, trackId?: number) {
  const u = new URL("/api/subjects/", window.location.origin)
  if (search) u.searchParams.set("search", search)
  if (trackId) u.searchParams.set("trackId", String(trackId))
  const res = await fetch(u.toString(), { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch subjects")
  return res.json()
}

async function createOrUpdate(subject?: Subject, payload?: FormData) {
  const base = "/api/subjects/"
  const url = subject ? `${base}${subject.id}/` : base
  const method = subject ? "PUT" : "POST"
  const res = await fetch(url, { method, body: payload })
  if (!res.ok) throw new Error(await res.text())
}

async function removeSubject(id: number) {
  const res = await fetch(`/api/subjects/${id}/`, { method: "DELETE" })
  if (!res.ok) throw new Error("Delete failed")
}

export default function SubjectsClient() {
  const { toast } = useToast()
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState("")
  const [rows, setRows] = useState<Subject[]>([])
  const [tracks, setTracks] = useState<Track[]>([])
  const [filterTrackId, setFilterTrackId] = useState<number | undefined>(undefined)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Subject | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [form, setForm] = useState<{ title: string; description: string; trackId?: number; thumbnail?: File | null }>({
    title: "",
    description: "",
    trackId: undefined,
    thumbnail: null,
  })

  function resetForm() {
    setForm({ title: "", description: "", trackId: undefined, thumbnail: null })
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

  function openEdit(row: Subject) {
    setEditing(row)
    setForm({ title: row.title || "", description: row.description || "", trackId: row.trackId, thumbnail: null })
    setPreview(row.thumbnail_url || null)
    setOpen(true)
  }

  async function load() {
    try {
      const [subj, trk] = await Promise.all([listSubjects(search, filterTrackId), fetchTracks()])
      setRows(Array.isArray(subj) ? subj : subj?.results || [])
      setTracks(trk)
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
  }, [search, filterTrackId])

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData()
    fd.append("title", form.title)
    fd.append("description", form.description)
    if (form.trackId) fd.append("trackId", String(form.trackId))
    if (form.thumbnail) fd.append("thumbnail", form.thumbnail)
    startTransition(async () => {
      try {
        await createOrUpdate(editing ?? undefined, fd)
        toast({ title: "Saved", description: "Subject saved successfully" })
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
        await removeSubject(id)
        toast({ title: "Deleted", description: "Subject removed" })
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
            placeholder="Search subjects..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          value={filterTrackId ? String(filterTrackId) : "all"}
          onValueChange={(v) => setFilterTrackId(v === "all" ? undefined : Number(v))}
        >
          <SelectTrigger className="w-[220px]">
            <SelectValue placeholder="Filter by Track" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tracks</SelectItem>
            {tracks.map((t) => (
              <SelectItem key={t.id} value={String(t.id)}>
                {t.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={openCreate} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          New Subject
        </Button>
      </div>

      <div className="border rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Thumb</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Track</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[140px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => {
              const track = tracks.find((t) => t.id === r.trackId)
              return (
                <TableRow key={r.id}>
                  <TableCell>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={r.thumbnail_url || "/placeholder.svg?height=48&width=48&query=subject%20thumbnail"}
                      alt={`${r.title} thumbnail`}
                      width={48}
                      height={48}
                      className="rounded object-cover aspect-square"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{r.title}</TableCell>
                  <TableCell className="text-muted-foreground">{track?.title || "-"}</TableCell>
                  <TableCell className="text-muted-foreground">{r.description || "-"}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => openEdit(r)}>
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <ConfirmDialog
                        title="Delete subject?"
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
                  No subjects found
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Subject" : "Create Subject"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
                required
                placeholder={'e.g. "Mathematics"'}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="track">Track</Label>
              <Select
                value={form.trackId ? String(form.trackId) : "all"}
                onValueChange={(v) => setForm((s) => ({ ...s, trackId: v === "all" ? undefined : Number(v) }))}
              >
                <SelectTrigger id="track">
                  <SelectValue placeholder="Select a track" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Tracks</SelectItem>
                  {tracks.map((t) => (
                    <SelectItem key={t.id} value={String(t.id)}>
                      {t.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
            <div className="space-y-2">
              <Label>Thumbnail</Label>
              <FileField previewUrl={preview} onChange={(f) => onFileChange(f)} accept="image/*" />
            </div>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || form.trackId === undefined}>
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
