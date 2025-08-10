export type User = {
  id: number
  email: string
  password: string
  name: string
  role: "admin" | "instructor"
}

export type Track = {
  id: number
  title: string
  description?: string
  thumbnail_url?: string
  createdAt: number
  updatedAt: number
}

export type Subject = {
  id: number
  trackId: number
  title: string
  description?: string
  thumbnail_url?: string
  createdAt: number
  updatedAt: number
}

export type Chapter = {
  id: number
  subjectId: number
  title: string
  index?: number
  description?: string
  thumbnail_url?: string
  createdAt: number
  updatedAt: number
}

export type Topic = {
  id: number
  chapterId: number
  title: string
  index?: number
  description?: string
  createdAt: number
  updatedAt: number
}

let _id = 1
const nextId = () => _id++

export const db = {
  users: [
    { id: nextId(), email: "admin@demo.com", password: "admin123", name: "Admin User", role: "admin" as const },
    {
      id: nextId(),
      email: "instructor@demo.com",
      password: "password",
      name: "Instructor User",
      role: "instructor" as const,
    },
  ] as User[],

  tracks: [] as Track[],
  subjects: [] as Subject[],
  chapters: [] as Chapter[],
  topics: [] as Topic[],

  // Tracks
  createTrack(input: Omit<Track, "id" | "createdAt" | "updatedAt">) {
    const now = Date.now()
    const row: Track = { id: nextId(), createdAt: now, updatedAt: now, ...input }
    this.tracks.unshift(row)
    return row
  },
  updateTrack(id: number, patch: Partial<Omit<Track, "id" | "createdAt">>) {
    const idx = this.tracks.findIndex((t) => t.id === id)
    if (idx === -1) return null
    const now = Date.now()
    this.tracks[idx] = { ...this.tracks[idx], ...patch, updatedAt: now }
    return this.tracks[idx]
  },
  deleteTrack(id: number) {
    // Cascade: subjects -> chapters -> topics
    const subjIds = this.subjects.filter((s) => s.trackId === id).map((s) => s.id)
    const chapIds = this.chapters.filter((c) => subjIds.includes(c.subjectId)).map((c) => c.id)
    this.topics = this.topics.filter((t) => !chapIds.includes(t.chapterId))
    this.chapters = this.chapters.filter((c) => !subjIds.includes(c.subjectId))
    this.subjects = this.subjects.filter((s) => s.trackId !== id)
    const idx = this.tracks.findIndex((t) => t.id === id)
    if (idx === -1) return false
    this.tracks.splice(idx, 1)
    return true
  },

  // Subjects
  createSubject(input: Omit<Subject, "id" | "createdAt" | "updatedAt">) {
    const now = Date.now()
    const row: Subject = { id: nextId(), createdAt: now, updatedAt: now, ...input }
    this.subjects.unshift(row)
    return row
  },
  updateSubject(id: number, patch: Partial<Omit<Subject, "id" | "createdAt">>) {
    const idx = this.subjects.findIndex((s) => s.id === id)
    if (idx === -1) return null
    const now = Date.now()
    this.subjects[idx] = { ...this.subjects[idx], ...patch, updatedAt: now }
    return this.subjects[idx]
  },
  deleteSubject(id: number) {
    // Cascade: chapters -> topics
    const chapIds = this.chapters.filter((c) => c.subjectId === id).map((c) => c.id)
    this.topics = this.topics.filter((t) => !chapIds.includes(t.chapterId))
    this.chapters = this.chapters.filter((c) => c.subjectId !== id)
    const idx = this.subjects.findIndex((s) => s.id === id)
    if (idx === -1) return false
    this.subjects.splice(idx, 1)
    return true
  },

  // Chapters
  createChapter(input: Omit<Chapter, "id" | "createdAt" | "updatedAt">) {
    const now = Date.now()
    const row: Chapter = { id: nextId(), createdAt: now, updatedAt: now, ...input }
    this.chapters.unshift(row)
    return row
  },
  updateChapter(id: number, patch: Partial<Omit<Chapter, "id" | "createdAt">>) {
    const idx = this.chapters.findIndex((c) => c.id === id)
    if (idx === -1) return null
    const now = Date.now()
    this.chapters[idx] = { ...this.chapters[idx], ...patch, updatedAt: now }
    return this.chapters[idx]
  },
  deleteChapter(id: number) {
    // Cascade: topics
    this.topics = this.topics.filter((t) => t.chapterId !== id)
    const idx = this.chapters.findIndex((c) => c.id === id)
    if (idx === -1) return false
    this.chapters.splice(idx, 1)
    return true
  },

  // Topics
  createTopic(input: Omit<Topic, "id" | "createdAt" | "updatedAt">) {
    const now = Date.now()
    const row: Topic = { id: nextId(), createdAt: now, updatedAt: now, ...input }
    this.topics.unshift(row)
    return row
  },
  updateTopic(id: number, patch: Partial<Omit<Topic, "id" | "createdAt">>) {
    const idx = this.topics.findIndex((t) => t.id === id)
    if (idx === -1) return null
    const now = Date.now()
    this.topics[idx] = { ...this.topics[idx], ...patch, updatedAt: now }
    return this.topics[idx]
  },
  deleteTopic(id: number) {
    const idx = this.topics.findIndex((t) => t.id === id)
    if (idx === -1) return false
    this.topics.splice(idx, 1)
    return true
  },
}
