# LMS Admin Dashboard (Next.js App Router)

Features
- Token authentication against Django REST API; token stored in HTTP-only cookies via Server Actions.
- Protected dashboard with role-aware sidebar navigation.
- CRUD scaffold with a proxy route that attaches Authorization header.
- File uploads with previews (images, videos, PDFs).
- Search & filter, confirmation dialogs, toasts.
- Supabase client wired for optional activity logs or storage integrations.

Environment variables (server)
- API_BASE_URL: Base URL of your Django REST API (e.g. https://api.example.com)
- AUTH_SCHEME: Bearer (default) or Token, depending on your API
- NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY (optional, if using Supabase on client)
- SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (optional, if using Supabase on server)

Auth flow
- The login Server Action posts credentials to `${API_BASE_URL}/auth/login/`, reads the token from response (`token`, `access`, or `key`), and sets it as an HTTP-only cookie.
- Dashboard layout validates auth on the server and redirects unauthenticated users to /login.
- Client never sees the token; all API calls go through `/api/proxy/*`.

Replicate CRUD
- Follow `Tracks` implementation to build Subjects, Chapters, Topics, Exams, Questions, Videos, Notes.
- Update the endpoints and field names to match your API.

Deployment
- Configure env vars in your Vercel project.
- Use the built-in Deploy button in v0 to deploy.
