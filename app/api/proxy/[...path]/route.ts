import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

// Helper to build the upstream URL
function upstreamUrl(req: NextRequest, path: string[]) {
  const base = process.env.API_BASE_URL
  if (!base) throw new Error("Missing API_BASE_URL")
  const search = req.nextUrl.search || ""
  const clean = path.join("/")
  const sep = base.endsWith("/") ? "" : "/"
  return `${base}${sep}${clean}${search}`
}

async function handle(req: NextRequest, ctx: { params: { path: string[] } }) {
  const { path } = ctx.params
  const token = (await cookies()).get("auth-token")?.value
  if (!token) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const url = upstreamUrl(req, path)
  const method = req.method
  const auth = `${process.env.AUTH_SCHEME || "Bearer"} ${token}`

  const contentType = req.headers.get("content-type") || ""
  let body: BodyInit | null = null
  const headers: Record<string, string> = {
    Authorization: auth,
  }

  // Forward JSON or multipart bodies. For multipart, rebuild a FormData.
  if (method !== "GET" && method !== "HEAD") {
    if (contentType.includes("application/json")) {
      const json = await req.json()
      body = JSON.stringify(json)
      headers["Content-Type"] = "application/json"
    } else if (contentType.includes("multipart/form-data")) {
      const form = await req.formData()
      const fd = new FormData()
      for (const [k, v] of form.entries()) {
        fd.append(k, v as any)
      }
      body = fd
      // Note: let fetch set the correct multipart boundary header
    } else {
      // Try as text/blob
      const buf = await req.arrayBuffer()
      body = buf ? Buffer.from(buf) : null
      if (contentType) headers["Content-Type"] = contentType
    }
  }

  const res = await fetch(url, {
    method,
    headers,
    body,
    // don't cache admin mutations
    cache: "no-store",
  })

  // Stream through JSON or raw content
  const contentTypeRes = res.headers.get("content-type") || ""
  const init = {
    status: res.status,
    headers: { "content-type": contentTypeRes },
  }

  if (contentTypeRes.includes("application/json")) {
    const data = await res.json()
    return NextResponse.json(data, init)
  } else {
    const blob = await res.arrayBuffer()
    return new NextResponse(blob, init)
  }
}

export const GET = handle
export const POST = handle
export const PUT = handle
export const PATCH = handle
export const DELETE = handle
