-- Tables
create table if not exists public.tracks (
  id bigserial primary key,
  title text not null,
  description text,
  thumbnail_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id bigserial primary key,
  track_id bigint not null references public.tracks(id) on delete cascade,
  title text not null,
  description text,
  thumbnail_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chapters (
  id bigserial primary key,
  subject_id bigint not null references public.subjects(id) on delete cascade,
  title text not null,
  index_num integer,
  description text,
  thumbnail_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.topics (
  id bigserial primary key,
  chapter_id bigint not null references public.chapters(id) on delete cascade,
  title text not null,
  index_num integer,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_tracks_updated on public.tracks;
create trigger trg_tracks_updated before update on public.tracks for each row execute procedure public.set_updated_at();

drop trigger if exists trg_subjects_updated on public.subjects;
create trigger trg_subjects_updated before update on public.subjects for each row execute procedure public.set_updated_at();

drop trigger if exists trg_chapters_updated on public.chapters;
create trigger trg_chapters_updated before update on public.chapters for each row execute procedure public.set_updated_at();

drop trigger if exists trg_topics_updated on public.topics;
create trigger trg_topics_updated before update on public.topics for each row execute procedure public.set_updated_at();

-- Recommended: enable RLS and add policies if you will ever access from the client.
-- For this admin dashboard, we use the server-side Service Role key which bypasses RLS by design.
-- Security is your responsibility; enable RLS and add appropriate policies when exposing client reads/writes. [^1][^2]
-- alter table public.tracks enable row level security;
-- alter table public.subjects enable row level security;
-- alter table public.chapters enable row level security;
-- alter table public.topics enable row level security;
