// mockData.js — Seed data for the Relay frontend.
// Contains fake users, posts, groups, connections, and connection requests
// so the UI can be developed and tested without a backend.

// ── Users ──────────────────────────────────────────────
export const CURRENT_USER_ID = 'user-me'

export const users = [
  {
    id: 'user-me',
    name: 'Jorge Garza',
    handle: '@jorge',
    avatar: '🟢',
    bio: 'Building Relay. CS student.',
    connectionCode: 'RLY-7G2K',
  },
  {
    id: 'user-2',
    name: 'David Chen',
    handle: '@dchen',
    avatar: '🔵',
    bio: 'Full-stack dev. Coffee addict.',
    connectionCode: 'RLY-9X4M',
  },
  {
    id: 'user-3',
    name: 'Sarah Kim',
    handle: '@skim',
    avatar: '🟣',
    bio: 'UX designer & illustrator.',
    connectionCode: 'RLY-3P8N',
  },
  {
    id: 'user-4',
    name: 'Marcus Johnson',
    handle: '@mjohnson',
    avatar: '🟠',
    bio: 'Business major. Runs the campus bookstore.',
    connectionCode: 'RLY-5T1Q',
  },
  {
    id: 'user-5',
    name: 'Lily Tran',
    handle: '@ltran',
    avatar: '🔴',
    bio: 'Pre-med. Loves hiking.',
    connectionCode: 'RLY-8W6R',
  },
  {
    id: 'user-6',
    name: 'Jake Rivera',
    handle: '@jrivera',
    avatar: '🟡',
    bio: 'Music production & CS double major.',
    connectionCode: 'RLY-2H9V',
  },
  {
    id: 'user-7',
    name: 'Aisha Patel',
    handle: '@apatel',
    avatar: '🩵',
    bio: 'Data science enthusiast.',
    connectionCode: 'RLY-6K3S',
  },
]

// ── Connections (accepted = in your circle) ────────────
// userId and connectedUserId are both sides of the same link
export const connections = [
  { id: 'conn-1', userId: 'user-me', connectedUserId: 'user-2', status: 'accepted', createdAt: '2026-11-10' },
  { id: 'conn-2', userId: 'user-me', connectedUserId: 'user-3', status: 'accepted', createdAt: '2026-11-12' },
  { id: 'conn-3', userId: 'user-me', connectedUserId: 'user-4', status: 'accepted', createdAt: '2026-11-14' },
  { id: 'conn-4', userId: 'user-me', connectedUserId: 'user-5', status: 'accepted', createdAt: '2026-11-18' },
  // David is also connected to Jake and Aisha (friends-of-friends for us)
  { id: 'conn-5', userId: 'user-2', connectedUserId: 'user-6', status: 'accepted', createdAt: '2026-11-08' },
  { id: 'conn-6', userId: 'user-2', connectedUserId: 'user-7', status: 'accepted', createdAt: '2026-11-09' },
  // Sarah is connected to Aisha
  { id: 'conn-7', userId: 'user-3', connectedUserId: 'user-7', status: 'accepted', createdAt: '2026-11-11' },
]

// ── Pending connection requests (sent TO you) ──────────
export const connectionRequests = [
  { id: 'req-1', fromUserId: 'user-6', toUserId: 'user-me', createdAt: '2026-11-24' },
]

// ── Groups ─────────────────────────────────────────────
export const groups = [
  {
    id: 'group-1',
    name: 'CS Study Group',
    description: 'Collaborate on assignments and prep for exams.',
    emoji: '💻',
    members: ['user-me', 'user-2', 'user-3', 'user-7'],
    createdAt: '2026-10-01',
  },
  {
    id: 'group-2',
    name: 'Campus Events',
    description: 'Stay updated on what\'s happening around campus.',
    emoji: '🎉',
    members: ['user-me', 'user-4', 'user-5'],
    createdAt: '2026-10-05',
  },
  {
    id: 'group-3',
    name: 'Book Exchange',
    description: 'Buy, sell, and trade textbooks.',
    emoji: '📚',
    members: ['user-4', 'user-5', 'user-6'],
    createdAt: '2026-10-10',
  },
  {
    id: 'group-4',
    name: 'Music Production',
    description: 'Share beats, get feedback, find collaborators.',
    emoji: '🎵',
    members: ['user-6', 'user-2'],
    createdAt: '2026-10-15',
  },
]

// ── Posts ───────────────────────────────────────────────
// target: 'circle' means it was posted to the author's circle (and can relay).
// target: 'group-X' means it was posted to that group (no relay).
// relayedBy: if set, this copy was relayed through that user to reach you.
export const posts = [
  {
    id: 'post-1',
    authorId: 'user-2',
    kind: 'offer',
    title: 'Free coffee for anyone debugging with me',
    body: 'I\'m at the library until 8pm tonight working on the systems project. Happy to buy coffee for anyone who wants to pair-debug. Second floor, by the windows.',
    createdAt: '2026-11-25T10:30:00',
    target: 'circle',
    relayedBy: null,
    responses: [
      { userId: 'user-me', message: 'On my way! Save me a seat.', createdAt: '2026-11-25T10:45:00' },
    ],
  },
  {
    id: 'post-2',
    authorId: 'user-3',
    kind: 'notice',
    title: 'Design lab closed tomorrow',
    body: 'Heads up — the design lab on the 3rd floor is closed tomorrow for maintenance. They\'ll reopen Wednesday.',
    createdAt: '2026-11-25T09:15:00',
    target: 'circle',
    relayedBy: null,
    responses: [],
  },
  {
    id: 'post-3',
    authorId: 'user-4',
    kind: 'ask',
    title: 'Need a ride to the airport Friday',
    body: 'My flight is at 6pm. Willing to split gas + buy you dinner. Anyone heading that direction?',
    createdAt: '2026-11-24T18:00:00',
    target: 'circle',
    relayedBy: null,
    responses: [
      { userId: 'user-5', message: 'I can take you! DM me the terminal.', createdAt: '2026-11-24T18:30:00' },
    ],
  },
  {
    id: 'post-4',
    authorId: 'user-5',
    kind: 'event',
    title: 'Thanksgiving potluck',
    body: 'Hosting a small Thanksgiving potluck for people staying on campus over break. Bring a dish!',
    createdAt: '2026-11-24T14:00:00',
    target: 'circle',
    eventDate: '2026-11-27T17:00:00',
    eventLocation: 'Elm Street Apartments, Unit 4B',
    relayedBy: null,
    responses: [
      { userId: 'user-me', message: 'I\'ll bring mac and cheese!', createdAt: '2026-11-24T14:20:00' },
      { userId: 'user-4', message: 'Count me in. Bringing pie.', createdAt: '2026-11-24T14:35:00' },
    ],
  },
  {
    id: 'post-5',
    authorId: 'user-6',
    kind: 'offer',
    title: 'Selling my audio interface — Scarlett 2i2',
    body: 'Upgrading my setup. Scarlett 2i2 3rd gen, works perfectly. $80 OBO. Comes with the USB-C cable.',
    createdAt: '2026-11-24T11:00:00',
    target: 'circle',
    // This post reached us through David (a relay — Jake is David's connection, not ours directly)
    relayedBy: 'user-2',
    responses: [],
  },
  {
    id: 'post-6',
    authorId: 'user-7',
    kind: 'ask',
    title: 'Looking for a Python tutor',
    body: 'Struggling with pandas and data visualization. Willing to pay $20/hr for tutoring sessions. Preferably someone who\'s taken DS 320.',
    createdAt: '2026-11-23T16:00:00',
    target: 'circle',
    // Reached us through David (Aisha is David's connection)
    relayedBy: 'user-2',
    responses: [],
  },
  {
    id: 'post-7',
    authorId: 'user-2',
    kind: 'notice',
    title: 'Final project repo is up',
    body: 'Just pushed the boilerplate for our group project. Check the pinned message in the group for the GitHub link.',
    createdAt: '2026-11-23T10:00:00',
    target: 'group-1',
    relayedBy: null,
    responses: [
      { userId: 'user-3', message: 'Cloned it. Looks good!', createdAt: '2026-11-23T10:30:00' },
    ],
  },
  {
    id: 'post-8',
    authorId: 'user-me',
    kind: 'event',
    title: 'Study session for finals',
    body: 'Let\'s meet up and grind through the review material together. Bring your notes!',
    createdAt: '2026-11-22T20:00:00',
    target: 'group-1',
    eventDate: '2026-12-01T14:00:00',
    eventLocation: 'Library, Room 204',
    relayedBy: null,
    responses: [
      { userId: 'user-7', message: 'I\'ll be there!', createdAt: '2026-11-22T20:15:00' },
    ],
  },
  {
    id: 'post-9',
    authorId: 'user-4',
    kind: 'offer',
    title: 'Calculus II textbook — free',
    body: 'Done with this class. Stewart\'s Calculus, 8th edition. Some highlighting but it\'s all there. First come first served.',
    createdAt: '2026-11-22T12:00:00',
    target: 'group-3',
    relayedBy: null,
    responses: [],
  },
  {
    id: 'post-10',
    authorId: 'user-5',
    kind: 'notice',
    title: 'Parking lot B closing for event',
    body: 'Campus security just announced Lot B will be closed Saturday morning for the alumni 5K. Park in Lot D instead.',
    createdAt: '2026-11-21T09:00:00',
    target: 'group-2',
    relayedBy: null,
    responses: [],
  },
]

// ── Blocked accounts ───────────────────────────────────
export const blockedUsers = []

// ── Helper: generate a random connection code ──────────
export function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'RLY-'
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}
