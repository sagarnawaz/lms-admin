import express from "express"
import cors from "cors"
import multer from "multer"
import jwt from "jsonwebtoken"

const app = express()
const upload = multer()
app.use(cors())
app.use(express.json())

// In-memory store
let _id = 1
const nextId = () => _id++
const users = [
  { id: nextId(), email: "admin@demo.com", password: "admin123", name: "Admin User", role: "admin" },
  { id: nextId(), email: "instructor@demo.com", password: "password", name: "Instructor User", role: "instructor" },
]
const tracks = []

const SECRET = process.env.JWT_SECRET || "dev-secret-change-me"

function auth(req, res, next) {
  const h = req.headers.authorization || ""
  const token = h.startsWith("Bearer ") ? h.slice(7) : null
  if (!token) return res.status(401).json({ error: "Unauthorized" })
  try {
    req.user = jwt.verify(token, SECRET)
    next()
  } catch {
    return res.status(401).json({ error: "Unauthorized" })
  }
}

function requireRole(role) {
  return (req, res, next) => {
    const r = req.user?.role
    if (role === "admin" ? r === "admin" : r === "admin" || r === "instructor") return next()
    return res.status(403).json({ error: "Forbidden" })
  }
}

// Auth
app.post("/auth/login", (req, res) => {
  const { email, password } = req.body || {}
  const user = users.find((u) => u.email.toLowerCase() === String(email).toLowerCase() && u.password === password)
  if (!user) return res.status(401).json({ error: "Invalid credentials" })
  const token = jwt.sign({ sub: String(user.id), email: user.email, name: user.name, role: user.role }, SECRET, {
    expiresIn: "7d",
  })
  res.json({ token, user: { email: user.email, name: user.name, role: user.role } })
})

app.get("/auth/me", auth, (req, res) => {
  res.json({ email: req.user.email, name: req.user.name, role: req.user.role })
})

// Tracks
app.get("/tracks", auth, (req, res) => {
  const q = (req.query.search || "").toString().toLowerCase()
  const items = q ? tracks.filter((t) => t.title.toLowerCase().includes(q)) : tracks
  res.json(items)
})

app.post("/tracks", auth, requireRole("instructor"), upload.single("thumbnail"), (req, res) => {
  const { title = "", description = "" } = req.body || {}
  let thumbnail_url
  if (req.file) {
    const base64 = req.file.buffer.toString("base64")
    thumbnail_url = `data:${req.file.mimetype};base64,${base64}`
  }
  const now = Date.now()
  const row = { id: nextId(), title, description, thumbnail_url, createdAt: now, updatedAt: now }
  tracks.unshift(row)
  res.status(201).json(row)
})

app.put("/tracks/:id", auth, requireRole("instructor"), upload.single("thumbnail"), (req, res) => {
  const id = Number(req.params.id)
  const idx = tracks.findIndex((t) => t.id === id)
  if (idx === -1) return res.status(404).json({ error: "Not found" })

  const patch = {}
  if ("title" in req.body) patch.title = req.body.title
  if ("description" in req.body) patch.description = req.body.description
  if (req.file) {
    const base64 = req.file.buffer.toString("base64")
    patch.thumbnail_url = `data:${req.file.mimetype};base64,${base64}`
  }
  tracks[idx] = { ...tracks[idx], ...patch, updatedAt: Date.now() }
  res.json(tracks[idx])
})

app.delete("/tracks/:id", auth, requireRole("admin"), (req, res) => {
  const id = Number(req.params.id)
  const idx = tracks.findIndex((t) => t.id === id)
  if (idx === -1) return res.status(404).json({ error: "Not found" })
  tracks.splice(idx, 1)
  res.json({ ok: true })
})

const port = process.env.PORT || 4000
app.listen(port, () => {
  console.log(`Express API listening on http://localhost:${port}`)
  console.log("Users:")
  console.log("  admin@example.com / admin123")
  console.log("  instructor@example.com / password")
})
