-- RumaBaca: user profiles and friend requests
-- Run this migration in the Supabase SQL Editor before enabling the Friends page.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text not null default 'Pembaca RumaBaca',
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  addressee_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint friend_requests_not_self check (requester_id <> addressee_id),
  constraint friend_requests_unique_pair unique (requester_id, addressee_id)
);

create index if not exists friend_requests_addressee_status_idx
  on public.friend_requests (addressee_id, status);
create index if not exists friend_requests_requester_status_idx
  on public.friend_requests (requester_id, status);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute procedure public.set_updated_at();

drop trigger if exists friend_requests_set_updated_at on public.friend_requests;
create trigger friend_requests_set_updated_at
before update on public.friend_requests
for each row execute procedure public.set_updated_at();

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
  raw_username text;
begin
  raw_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    split_part(coalesce(new.email, 'pembaca'), '@', 1)
  );
  raw_username := lower(regexp_replace(
    coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(coalesce(new.email, 'pembaca'), '@', 1)),
    '[^a-zA-Z0-9_]', '', 'g'
  ));
  if raw_username = '' then raw_username := 'pembaca'; end if;
  raw_username := left(raw_username, 24) || '_' || substr(new.id::text, 1, 6);

  insert into public.profiles (id, username, display_name, avatar_url)
  values (new.id, raw_username, raw_name, new.raw_user_meta_data ->> 'avatar_url')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_profile on auth.users;
create trigger on_auth_user_created_profile
after insert on auth.users
for each row execute procedure public.handle_new_user_profile();

-- Backfill profiles for accounts created before this migration.
insert into public.profiles (id, username, display_name)
select
  u.id,
  left(
    coalesce(
      nullif(
        lower(regexp_replace(
          coalesce(u.raw_user_meta_data ->> 'username', split_part(coalesce(u.email, 'pembaca'), '@', 1)),
          '[^a-zA-Z0-9_]', '', 'g'
        )),
        ''
      ),
      'pembaca'
    ),
    24
  ) || '_' || substr(u.id::text, 1, 6),
  coalesce(
    nullif(trim(u.raw_user_meta_data ->> 'display_name'), ''),
    split_part(coalesce(u.email, 'Pembaca RumaBaca'), '@', 1)
  )
from auth.users u
on conflict (id) do nothing;

alter table public.profiles enable row level security;
alter table public.friend_requests enable row level security;

drop policy if exists "Authenticated users can view profiles" on public.profiles;
create policy "Authenticated users can view profiles"
on public.profiles for select to authenticated using (true);

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
on public.profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "Users can insert their own profile" on public.profiles;
create policy "Users can insert their own profile"
on public.profiles for insert to authenticated with check (auth.uid() = id);

drop policy if exists "Users can view their own friend requests" on public.friend_requests;
create policy "Users can view their own friend requests"
on public.friend_requests for select to authenticated
using (auth.uid() = requester_id or auth.uid() = addressee_id);

drop policy if exists "Users can send friend requests" on public.friend_requests;
create policy "Users can send friend requests"
on public.friend_requests for insert to authenticated
with check (auth.uid() = requester_id and status = 'pending' and requester_id <> addressee_id);

drop policy if exists "Recipients can respond to friend requests" on public.friend_requests;
create policy "Recipients can respond to friend requests"
on public.friend_requests for update to authenticated
using (auth.uid() = addressee_id and status = 'pending')
with check (auth.uid() = addressee_id and status in ('accepted', 'rejected'));

drop policy if exists "Participants can remove friend requests" on public.friend_requests;
create policy "Participants can remove friend requests"
on public.friend_requests for delete to authenticated
using (auth.uid() = requester_id or auth.uid() = addressee_id);
