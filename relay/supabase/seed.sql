-- seed.sql — Test data for Relay, matching the mockData.js seed.
-- Run this AFTER schema.sql and AFTER creating auth users in Supabase.
--
-- NOTE: These UUIDs are placeholders. When you wire up Supabase Auth,
-- each user will get a real auth.users entry and you'll replace the
-- auth_id values below with actual Supabase Auth UUIDs.
-- For now these let you see the schema working in the table editor.

-- ── Users ─────────────────────────────────────────────────
-- Using deterministic UUIDs so foreign keys line up in this seed file.

insert into public.users (id, auth_id, name, handle, avatar, bio, connection_code) values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Jorge Garza',     '@jorge',    '🟢', 'Building Relay. CS student.',                  'RLY-7G2K'),
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000002', 'David Chen',      '@dchen',    '🔵', 'Full-stack dev. Coffee addict.',               'RLY-9X4M'),
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000003', 'Sarah Kim',       '@skim',     '🟣', 'UX designer & illustrator.',                   'RLY-3P8N'),
  ('00000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'Marcus Johnson',  '@mjohnson', '🟠', 'Business major. Runs the campus bookstore.',   'RLY-5T1Q'),
  ('00000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000005', 'Lily Tran',       '@ltran',    '🔴', 'Pre-med. Loves hiking.',                       'RLY-8W6R'),
  ('00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000006', 'Jake Rivera',     '@jrivera',  '🟡', 'Music production & CS double major.',          'RLY-2H9V'),
  ('00000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000007', 'Aisha Patel',     '@apatel',   '🩵', 'Data science enthusiast.',                     'RLY-6K3S');


-- ── Connections ───────────────────────────────────────────

insert into public.connections (requester_id, receiver_id, status) values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'accepted'),  -- Jorge ↔ David
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003', 'accepted'),  -- Jorge ↔ Sarah
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000004', 'accepted'),  -- Jorge ↔ Marcus
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', 'accepted'),  -- Jorge ↔ Lily
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000006', 'accepted'),  -- David ↔ Jake (friend-of-friend)
  ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000007', 'accepted'),  -- David ↔ Aisha (friend-of-friend)
  ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000007', 'accepted'),  -- Sarah ↔ Aisha
  ('00000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000001', 'pending');   -- Jake → Jorge (pending request)


-- ── Groups ────────────────────────────────────────────────

insert into public.groups (id, name, emoji, description, created_by) values
  ('10000000-0000-0000-0000-000000000001', 'CS Study Group',     '💻', 'Collaborate on assignments and prep for exams.',       '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002', 'Campus Events',      '🎉', 'Stay updated on what''s happening around campus.',      '00000000-0000-0000-0000-000000000004'),
  ('10000000-0000-0000-0000-000000000003', 'Book Exchange',      '📚', 'Buy, sell, and trade textbooks.',                      '00000000-0000-0000-0000-000000000004'),
  ('10000000-0000-0000-0000-000000000004', 'Music Production',   '🎵', 'Share beats, get feedback, find collaborators.',       '00000000-0000-0000-0000-000000000006');


-- ── Group members ─────────────────────────────────────────

insert into public.group_members (group_id, user_id) values
  -- CS Study Group: Jorge, David, Sarah, Aisha
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000003'),
  ('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000007'),
  -- Campus Events: Jorge, Marcus, Lily
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000004'),
  ('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000005'),
  -- Book Exchange: Marcus, Lily, Jake
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000005'),
  ('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000006'),
  -- Music Production: Jake, David
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000006'),
  ('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000002');


-- ── Posts ──────────────────────────────────────────────────

insert into public.posts (id, author_id, kind, title, body, target_type, target_id, event_date, event_location) values
  -- Circle posts
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'offer',  'Free coffee for anyone debugging with me',  'I''m at the library until 8pm tonight working on the systems project. Happy to buy coffee for anyone who wants to pair-debug. Second floor, by the windows.', 'circle', null, null, null),
  ('20000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 'notice', 'Design lab closed tomorrow',                 'Heads up — the design lab on the 3rd floor is closed tomorrow for maintenance. They''ll reopen Wednesday.',                                                   'circle', null, null, null),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'ask',    'Need a ride to the airport Friday',           'My flight is at 6pm. Willing to split gas + buy you dinner. Anyone heading that direction?',                                                                   'circle', null, null, null),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000005', 'event',  'Thanksgiving potluck',                        'Hosting a small Thanksgiving potluck for people staying on campus over break. Bring a dish!',                                                                  'circle', null, '2026-11-27T17:00:00Z', 'Elm Street Apartments, Unit 4B'),
  ('20000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000006', 'offer',  'Selling my audio interface — Scarlett 2i2',   'Upgrading my setup. Scarlett 2i2 3rd gen, works perfectly. $80 OBO. Comes with the USB-C cable.',                                                              'circle', null, null, null),
  ('20000000-0000-0000-0000-000000000006', '00000000-0000-0000-0000-000000000007', 'ask',    'Looking for a Python tutor',                  'Struggling with pandas and data visualization. Willing to pay $20/hr for tutoring sessions. Preferably someone who''s taken DS 320.',                          'circle', null, null, null),

  -- Group posts
  ('20000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000002', 'notice', 'Final project repo is up',                    'Just pushed the boilerplate for our group project. Check the pinned message in the group for the GitHub link.',                                               'group', '10000000-0000-0000-0000-000000000001', null, null),
  ('20000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000001', 'event',  'Study session for finals',                    'Let''s meet up and grind through the review material together. Bring your notes!',                                                                             'group', '10000000-0000-0000-0000-000000000001', '2026-12-01T14:00:00Z', 'Library, Room 204'),
  ('20000000-0000-0000-0000-000000000009', '00000000-0000-0000-0000-000000000004', 'offer',  'Calculus II textbook — free',                 'Done with this class. Stewart''s Calculus, 8th edition. Some highlighting but it''s all there. First come first served.',                                       'group', '10000000-0000-0000-0000-000000000003', null, null),
  ('20000000-0000-0000-0000-000000000010', '00000000-0000-0000-0000-000000000005', 'notice', 'Parking lot B closing for event',              'Campus security just announced Lot B will be closed Saturday morning for the alumni 5K. Park in Lot D instead.',                                               'group', '10000000-0000-0000-0000-000000000002', null, null);


-- ── Responses ─────────────────────────────────────────────

insert into public.responses (post_id, author_id, body) values
  ('20000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'On my way! Save me a seat.'),
  ('20000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000005', 'I can take you! DM me the terminal.'),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', 'I''ll bring mac and cheese!'),
  ('20000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000004', 'Count me in. Bringing pie.'),
  ('20000000-0000-0000-0000-000000000007', '00000000-0000-0000-0000-000000000003', 'Cloned it. Looks good!'),
  ('20000000-0000-0000-0000-000000000008', '00000000-0000-0000-0000-000000000007', 'I''ll be there!');
