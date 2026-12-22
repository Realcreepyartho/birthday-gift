-- 1. Create the wishes table
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  sender_name text null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),

  constraint wish_message_not_empty check (char_length(trim(message)) between 1 and 2000),
  constraint wish_sender_name_length check (sender_name is null or char_length(trim(sender_name)) <= 80)
);

-- 2. Index for fast owner inbox sorting
create index if not exists wishes_created_at_idx on public.wishes (created_at desc);

-- 3. Server-side spam protection (rate limit + sanitize)
create or replace function public.guard_wish_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  recent_count integer;
begin
  new.message := trim(new.message);
  if new.sender_name is not null then
    new.sender_name := nullif(trim(new.sender_name), '');
  end if;

  new.is_read := false;
  new.created_at := now();

  select count(*) into recent_count
  from public.wishes
  where created_at > now() - interval '10 minutes';

  if recent_count >= 5 then
    raise exception 'Too many wishes sent recently. Please wait a few minutes and try again.'
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_wish_insert on public.wishes;
create trigger trg_guard_wish_insert
before insert on public.wishes
for each row
execute function public.guard_wish_insert();

-- 4. Enable Row Level Security (RLS)
alter table public.wishes enable row level security;

revoke all on table public.wishes from anon, authenticated;
grant insert on table public.wishes to anon, authenticated;
grant select, update, delete on table public.wishes to authenticated;

drop policy if exists "Visitors can insert wishes" on public.wishes;
create policy "Visitors can insert wishes"
on public.wishes
for insert
to anon, authenticated
with check (
  char_length(trim(message)) between 1 and 2000
  and is_read = false
);

-- Replace creepyartho@gmail.com with your exact Supabase Auth owner email if needed
drop policy if exists "Owner can read wishes" on public.wishes;
create policy "Owner can read wishes"
on public.wishes
for select
to authenticated
using (((select auth.jwt()) ->> 'email') = 'creepyartho@gmail.com');

drop policy if exists "Owner can update wishes" on public.wishes;
create policy "Owner can update wishes"
on public.wishes
for update
to authenticated
using (((select auth.jwt()) ->> 'email') = 'creepyartho@gmail.com')
with check (((select auth.jwt()) ->> 'email') = 'creepyartho@gmail.com');

drop policy if exists "Owner can delete wishes" on public.wishes;
create policy "Owner can delete wishes"
on public.wishes
for delete
to authenticated
using (((select auth.jwt()) ->> 'email') = 'creepyartho@gmail.com');
