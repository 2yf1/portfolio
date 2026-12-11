-- Run this once in Supabase Dashboard > SQL Editor.
-- Dashboard API requests use the service role key only inside Netlify Functions.
create table if not exists public.user_permissions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  role text not null default 'editor' check (role in ('admin', 'editor')),
  permissions text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_content (
  id text primary key check (id = 'main'),
  content jsonb not null,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Enable instant public refreshes when the published content row changes.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'portfolio_content'
     ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.portfolio_content;
  END IF;
END $$;

alter table public.user_permissions enable row level security;
alter table public.portfolio_content enable row level security;

-- The public portfolio can read its published content, but only the trusted
-- Netlify Function (service role, never sent to the browser) can write it.
drop policy if exists "published portfolio is readable" on public.portfolio_content;
create policy "published portfolio is readable"
  on public.portfolio_content for select to anon, authenticated using (true);

-- Do not add anon/authenticated policies on user_permissions. The service role
-- bypasses RLS and is used only after JWT and permission checks in the function.
revoke all on public.user_permissions from anon, authenticated;
revoke all on public.portfolio_content from anon, authenticated;
grant select on public.portfolio_content to anon, authenticated;

-- The server-side function uses the service role for its protected API calls.
-- These grants are idempotent and do not grant writes to client-facing roles.
grant usage on schema public to service_role;
grant select, insert, update, delete on public.user_permissions, public.portfolio_content to service_role;
