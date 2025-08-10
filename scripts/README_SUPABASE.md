Supabase setup steps

1) Add env vars to your project
- SUPABASE_URL
- SUPABASE_SERVICE_ROLE_KEY
- (Optional for client) NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY

2) Create tables
- Open your Supabase project's SQL Editor and paste the contents of scripts/sql/0001_init.sql.
- Run it once to create tables and triggers.

3) Create storage bucket
- The code will attempt to create a public bucket named "media" automatically on first upload.
- Alternatively, create it manually in Storage as a Public bucket named "media".

4) Deploy and test
- Log in to the dashboard (admin@example.com / admin123).
- Create Tracks, Subjects, Chapters, Topics and verify they persist on refresh.

Security notes
- This admin dashboard uses the Service Role key on the server in Route Handlers. Keep it server-only; do not expose it to the client. You are responsible for applying RLS policies for any client-side access paths you add in the future [^1][^2].
- Consider using Supabase Branching for safer schema iteration between environments [^3].
