"use client"

import type React from "react"

import { useEffect, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Plus, Search, Trash2, Pencil } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import { ConfirmDialog } from "@/components/util/confirm-dialog"
import { cn } from "@/lib/utils"

type Track = {
  id: number | string
  title: string
  description?: string
  thumbnail_url?: string
}

async function apiList(search: string) {
  const u = new URL("/api/tracks/", window.location.origin)
  if (search) u.searchParams.set("search", search)
  const res = await fetch(u.toString(), { cache: "no-store" })
  if (!res.ok) throw new Error("Failed to fetch tracks")
  return res.json()
}

async function apiCreateOrUpdate(track?: Track, payload?: FormData) {
  const base = "/api/tracks/"
  const url = track ? `${base}${track.id}/` : base
  const method = track ? "PUT" : "POST"
  const res = await fetch(url, {
    method,
    body: payload,
  })
  if (!res.ok) {
    const msg = await res.text()
    throw new Error(msg || "Save failed")
  }
}

async function apiDelete(id: Track["id"]) {
  const res = await fetch(`/api/tracks/${id}/`, { method: "DELETE" })
  if (!res.ok) throw new Error("Delete failed")
}

export default function TracksClient() {
  const { toast } = useToast()
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [search, setSearch] = useState("")
  const [rows, setRows] = useState<Track[]>([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Track | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  const [form, setForm] = useState<{ title: string; description: string; thumbnail?: File | null }>({
    title: "",
    description: "",
    thumbnail: null,
  })

  const resetForm = () => {
    setForm({ title: "", description: "", thumbnail: null })
    setPreview(null)
    setEditing(null)
  }

  function openCreate() {
    resetForm()
    setOpen(true)
  }

  function openEdit(track: Track) {
    setEditing(track)
    setForm({
      title: track.title || "",
      description: track.description || "",
      thumbnail: null,
    })
    setPreview(track.thumbnail_url || null)
    setOpen(true)
  }

  function onFileChange(file?: File | null) {
    setForm((s) => ({ ...s, thumbnail: file || null }))
    if (file) {
      const url = URL.createObjectURL(file)
      setPreview(url)
    } else {
      setPreview(null)
    }
  }

  async function load() {
    try {
      const data = await apiList(search)
      const list: Track[] = Array.isArray(data) ? data : data?.results || []
      setRows(list)
    } catch (e: any) {
      toast({ title: "Error", description: e?.message || "Failed to load tracks", variant: "destructive" })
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
  }, [search])

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData()
    fd.append("title", form.title)
    fd.append("description", form.description)
    if (form.thumbnail) fd.append("thumbnail", form.thumbnail)
    startTransition(async () => {
      try {
        await apiCreateOrUpdate(editing ?? undefined, fd)
        toast({ title: "Saved", description: "Track saved successfully" })
        setOpen(false)
        resetForm()
        await load()
        router.refresh()
      } catch (e: any) {
        toast({ title: "Save failed", description: e?.message || "Unable to save", variant: "destructive" })
      }
    })
  }

  function onDelete(id: Track["id"]) {
    startTransition(async () => {
      try {
        await apiDelete(id)
        toast({ title: "Deleted", description: "Track removed" })
        await load()
        router.refresh()
      } catch (e: any) {
        toast({ title: "Delete failed", description: e?.message || "Unable to delete", variant: "destructive" })
      }
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="relative w-full max-w-xs">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search tracks..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button onClick={openCreate} className="ml-auto">
          <Plus className="mr-2 h-4 w-4" />
          New Track
        </Button>
      </div>

      <div className="border rounded-md overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Thumb</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-[140px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={String(r.id)}>
                <TableCell>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={r.thumbnail_url || "/placeholder.svg?height=48&width=48&query=track%20thumbnail"}
                    alt={`${r.title} thumbnail`}
                    width={48}
                    height={48}
                    className="rounded object-cover aspect-square"
                  />
                </TableCell>
                <TableCell className="font-medium">{r.title}</TableCell>
                <TableCell className="text-muted-foreground">{r.description || "-"}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button size="sm" variant="outline" onClick={() => openEdit(r)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <ConfirmDialog
                      title="Delete track?"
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
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground">
                  {"No tracks found"}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Track" : "Create Track"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => setForm((s) => ({ ...s, title: e.target.value }))}
                required
                placeholder={'e.g. "9th Grade Sindh Board"'}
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
            <div className="space-y-2">
              <Label>Thumbnail</Label>
              <FileField accept="image/*" onChange={onFileChange} previewUrl={preview} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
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
