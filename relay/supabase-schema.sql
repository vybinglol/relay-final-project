-- ============================================================
-- Relay — Supabase schema
-- Run this in the Supabase SQL Editor (supabase.com > your project > SQL Editor)
-- ============================================================

-- ── Profiles ────────────────────────────────────────────────
-- One row per auth user. Created automatically on signup via trigger.
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  handle text unique not null,
  avatar text not null default '🟢',
  bio text not null default '',
  connection_code text unique not null,
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can update own profile"
  on profiles for update using (auth.uid() = id);

-- ── Connections ─────────────────────────────────────────────
create table connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  connected_user_id uuid not null references profiles(id) on delete cascade,
  status text not null default 'accepted' check (status in ('accepted', 'pending')),
  created_at timestamptz not null default now(),
  unique (user_id, connected_user_id)
);

alter table connections enable row level security;

create policy "Users can see their own connections"
  on connections for select using (
    auth.uid() = user_id or auth.uid() = connected_user_id
  );

create policy "Users can insert connections they are part of"
  on connections for insert with check (
    auth.uid() = user_id
  );

create policy "Users can delete their own connections"
  on connections for delete using (
    auth.uid() = user_id or auth.uid() = connected_user_id
  );

create policy "Users can update connections they are part of"
  on connections for update using (
    auth.uid() = user_id or auth.uid() = connected_user_id
  );

-- ── Connection Requests ─────────────────────────────────────
create table connection_requests (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references profiles(id) on delete cascade,
  to_user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (from_user_id, to_user_id)
);

alter table connection_requests enable row level security;

create policy "Users can see requests involving them"
  on connection_requests for select using (
    auth.uid() = from_user_id or auth.uid() = to_user_id
  );

create policy "Users can send requests"
  on connection_requests for insert with check (
    auth.uid() = from_user_id
  );

create policy "Users can delete requests involving them"
  on connection_requests for delete using (
    auth.uid() = from_user_id or auth.uid() = to_user_id
  );

-- ── Groups ──────────────────────────────────────────────────
create table groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  emoji text not null default '📁',
  created_at timestamptz not null default now()
);

alter table groups enable row level security;

create policy "Groups are viewable by everyone"
  on groups for select using (true);

create policy "Authenticated users can create groups"
  on groups for insert with check (auth.uid() is not null);

-- ── Group Members ───────────────────────────────────────────
create table group_members (
  group_id uuid not null references groups(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);

alter table group_members enable row level security;

create policy "Group members are viewable by everyone"
  on group_members for select using (true);

create policy "Users can join groups"
  on group_members for insert with check (auth.uid() = user_id);

create policy "Users can leave groups"
  on group_members for delete using (auth.uid() = user_id);

-- ── Posts ────────────────────────────────────────────────────
create table posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references profiles(id) on delete cascade,
  kind text not null check (kind in ('ask', 'offer', 'notice', 'event')),
  title text not null,
  body text not null,
  target text not null default 'circle',
  relayed_by uuid references profiles(id) on delete set null,
  event_date timestamptz,
  event_location text,
  created_at timestamptz not null default now()
);

alter table posts enable row level security;

create policy "Posts are viewable by everyone"
  on posts for select using (true);

create policy "Users can create their own posts"
  on posts for insert with check (
    auth.uid() = author_id or auth.uid() = relayed_by
  );

create policy "Users can delete their own posts"
  on posts for delete using (auth.uid() = author_id);

-- ── Post Responses (comments) ───────────────────────────────
create table post_responses (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references posts(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now()
);

alter table post_responses enable row level security;

create policy "Responses are viewable by everyone"
  on post_responses for select using (true);

create policy "Users can create responses"
  on post_responses for insert with check (auth.uid() = user_id);

-- ── Blocked Users ───────────────────────────────────────────
create table blocked_users (
  user_id uuid not null references profiles(id) on delete cascade,
  blocked_user_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, blocked_user_id)
);

alter table blocked_users enable row level security;

create policy "Users can see their own blocks"
  on blocked_users for select using (auth.uid() = user_id);

create policy "Users can block others"
  on blocked_users for insert with check (auth.uid() = user_id);

create policy "Users can unblock others"
  on blocked_users for delete using (auth.uid() = user_id);

-- ── Helper function: generate a unique random connection code ─
create or replace function generate_connection_code()
returns text language plpgsql as $$
declare
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
  i int;
begin
  loop
    code := 'RLY-';
    for i in 1..4 loop
      code := code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    end loop;
    exit when not exists (select 1 from public.profiles where connection_code = code);
  end loop;
  return code;
end;
$$;

-- ── Helper function: generate a unique handle from a name ─────
create or replace function generate_unique_handle(base_name text)
returns text language plpgsql as $$
declare
  base_handle text;
  candidate text;
  suffix text;
  chars text := 'abcdefghjkmnpqrstuvwxyz23456789';
  i int;
begin
  base_handle := '@' || lower(replace(base_name, ' ', ''));
  if not exists (select 1 from public.profiles where handle = base_handle) then
    return base_handle;
  end if;
  loop
    suffix := '';
    for i in 1..4 loop
      suffix := suffix || substr(chars, floor(random() * length(chars) + 1)::int, 1);
    end loop;
    candidate := base_handle || suffix;
    exit when not exists (select 1 from public.profiles where handle = candidate);
  end loop;
  return candidate;
end;
$$;

-- ── Trigger: auto-create profile on signup ──────────────────
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  display_name text;
begin
  display_name := coalesce(new.raw_user_meta_data->>'name', 'user' || substr(new.id::text, 1, 8));
  insert into public.profiles (id, name, handle, avatar, bio, connection_code)
  values (
    new.id,
    display_name,
    public.generate_unique_handle(display_name),
    '🟢',
    '',
    public.generate_connection_code()
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- ── Seed data: default groups ───────────────────────────────
insert into groups (name, description, emoji) values
  ('CS Study Group', 'Collaborate on assignments and prep for exams.', '💻'),
  ('Campus Events', 'Stay updated on what''s happening around campus.', '🎉'),
  ('Book Exchange', 'Buy, sell, and trade textbooks.', '📚'),
  ('Music Production', 'Share beats, get feedback, find collaborators.', '🎵');
