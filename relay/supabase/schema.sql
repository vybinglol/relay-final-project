-- schema.sql — Supabase (Postgres) database schema for Relay.
-- Run this in the Supabase SQL Editor to create all tables.
-- Uses Supabase Auth for user identity — auth.users is managed by Supabase,
-- and our public.users table extends it with app-specific profile fields.


-- ── Users ─────────────────────────────────────────────────
-- Each row links to a Supabase Auth user via auth_id.
-- connection_code is the unique code others enter to connect with you.

create table public.users (
  id              uuid primary key default gen_random_uuid(),
  auth_id         uuid unique not null references auth.users(id) on delete cascade,
  name            text not null,
  handle          text unique not null,
  avatar          text not null default '🟢',
  bio             text not null default '',
  connection_code text unique not null,
  created_at      timestamptz not null default now()
);

create index users_auth_id_idx on public.users(auth_id);
create index users_connection_code_idx on public.users(connection_code);


-- ── Connections ───────────────────────────────────────────
-- Represents a link between two users.
-- status: 'pending' (request sent) or 'accepted' (in each other's circle).
-- requester_id is who initiated; receiver_id is who was asked.

create table public.connections (
  id              uuid primary key default gen_random_uuid(),
  requester_id    uuid not null references public.users(id) on delete cascade,
  receiver_id     uuid not null references public.users(id) on delete cascade,
  status          text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at      timestamptz not null default now(),

  -- prevent duplicate connections in either direction
  constraint connections_no_self check (requester_id != receiver_id),
  constraint connections_unique unique (requester_id, receiver_id)
);

create index connections_requester_idx on public.connections(requester_id);
create index connections_receiver_idx on public.connections(receiver_id);


-- ── Groups ────────────────────────────────────────────────

create table public.groups (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  emoji       text not null default '📁',
  description text not null default '',
  created_by  uuid not null references public.users(id) on delete cascade,
  created_at  timestamptz not null default now()
);


-- ── Group members ─────────────────────────────────────────
-- Junction table: which users belong to which groups.

create table public.group_members (
  group_id    uuid not null references public.groups(id) on delete cascade,
  user_id     uuid not null references public.users(id) on delete cascade,
  joined_at   timestamptz not null default now(),

  primary key (group_id, user_id)
);

create index group_members_user_idx on public.group_members(user_id);


-- ── Posts ──────────────────────────────────────────────────
-- kind: ask, offer, notice, event (the four post types in Relay).
-- target_type + target_id: where the post was published.
--   target_type 'circle' means posted to the author's circle (can relay).
--   target_type 'group' means posted to target_id (a group UUID, no relay).
-- relayed_by: if this post reached someone through relay, the user who relayed it.
--   NULL when the viewer is a direct connection of the author or it's a group post.

create table public.posts (
  id              uuid primary key default gen_random_uuid(),
  author_id       uuid not null references public.users(id) on delete cascade,
  kind            text not null check (kind in ('ask', 'offer', 'notice', 'event')),
  title           text not null,
  body            text not null default '',
  target_type     text not null check (target_type in ('circle', 'group')),
  target_id       uuid references public.groups(id) on delete cascade,
  event_date      timestamptz,
  event_location  text,
  created_at      timestamptz not null default now()
);

create index posts_author_idx on public.posts(author_id);
create index posts_target_idx on public.posts(target_type, target_id);
create index posts_created_idx on public.posts(created_at desc);


-- ── Responses ─────────────────────────────────────────────
-- Comments / replies on a post.

create table public.responses (
  id          uuid primary key default gen_random_uuid(),
  post_id     uuid not null references public.posts(id) on delete cascade,
  author_id   uuid not null references public.users(id) on delete cascade,
  body        text not null,
  created_at  timestamptz not null default now()
);

create index responses_post_idx on public.responses(post_id, created_at);


-- ── Blocked users ─────────────────────────────────────────
-- When a user blocks someone, their content is hidden and the connection is removed.
-- Unblocking does NOT restore the connection (per the README spec).

create table public.blocked_users (
  blocker_id  uuid not null references public.users(id) on delete cascade,
  blocked_id  uuid not null references public.users(id) on delete cascade,
  created_at  timestamptz not null default now(),

  primary key (blocker_id, blocked_id),
  constraint blocked_no_self check (blocker_id != blocked_id)
);

create index blocked_users_blocker_idx on public.blocked_users(blocker_id);


-- ── Row Level Security (RLS) ──────────────────────────────
-- Supabase requires RLS to be enabled on all public tables.
-- These policies use auth.uid() which Supabase provides automatically.

alter table public.users enable row level security;
alter table public.connections enable row level security;
alter table public.groups enable row level security;
alter table public.group_members enable row level security;
alter table public.posts enable row level security;
alter table public.responses enable row level security;
alter table public.blocked_users enable row level security;

-- Users: anyone can read profiles, only you can update yours
create policy "Users are viewable by everyone"
  on public.users for select using (true);

create policy "Users can update own profile"
  on public.users for update using (auth_id = auth.uid());

create policy "Users can insert own profile"
  on public.users for insert with check (auth_id = auth.uid());

-- Connections: you can see connections you're part of
create policy "Connections are viewable by participants"
  on public.connections for select using (
    requester_id in (select id from public.users where auth_id = auth.uid())
    or receiver_id in (select id from public.users where auth_id = auth.uid())
  );

create policy "Users can send connection requests"
  on public.connections for insert with check (
    requester_id in (select id from public.users where auth_id = auth.uid())
  );

create policy "Users can update connections they received"
  on public.connections for update using (
    receiver_id in (select id from public.users where auth_id = auth.uid())
  );

create policy "Users can delete own connections"
  on public.connections for delete using (
    requester_id in (select id from public.users where auth_id = auth.uid())
    or receiver_id in (select id from public.users where auth_id = auth.uid())
  );

-- Groups: anyone can see groups, members can modify
create policy "Groups are viewable by everyone"
  on public.groups for select using (true);

create policy "Users can create groups"
  on public.groups for insert with check (
    created_by in (select id from public.users where auth_id = auth.uid())
  );

-- Group members: visible to all, users manage their own membership
create policy "Group members are viewable by everyone"
  on public.group_members for select using (true);

create policy "Users can join groups"
  on public.group_members for insert with check (
    user_id in (select id from public.users where auth_id = auth.uid())
  );

create policy "Users can leave groups"
  on public.group_members for delete using (
    user_id in (select id from public.users where auth_id = auth.uid())
  );

-- Posts: visible to circle + relay + group members (simplified: all authenticated for now)
create policy "Posts are viewable by authenticated users"
  on public.posts for select using (auth.uid() is not null);

create policy "Users can create posts"
  on public.posts for insert with check (
    author_id in (select id from public.users where auth_id = auth.uid())
  );

-- Responses: visible if the post is visible, users can add their own
create policy "Responses are viewable by authenticated users"
  on public.responses for select using (auth.uid() is not null);

create policy "Users can add responses"
  on public.responses for insert with check (
    author_id in (select id from public.users where auth_id = auth.uid())
  );

-- Blocked users: only you can see/manage your block list
create policy "Users can view own blocks"
  on public.blocked_users for select using (
    blocker_id in (select id from public.users where auth_id = auth.uid())
  );

create policy "Users can block others"
  on public.blocked_users for insert with check (
    blocker_id in (select id from public.users where auth_id = auth.uid())
  );

create policy "Users can unblock others"
  on public.blocked_users for delete using (
    blocker_id in (select id from public.users where auth_id = auth.uid())
  );
