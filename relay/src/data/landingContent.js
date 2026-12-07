export const AUTH_URLS = {
  login: '/auth',
  signup: '/auth?mode=signup',
}

export const POST_EXAMPLES = [
  {
    kind: 'ask',
    eyebrow: 'Ask',
    title: 'Anyone headed to campus by 8?',
    body: 'Bus cancelled. Happy to split gas.',
    detail: 'Circle',
    author: 'JR',
  },
  {
    kind: 'offer',
    eyebrow: 'Offer',
    title: 'Organic chemistry textbook',
    body: 'Borrow it through finals.',
    detail: 'Today',
    author: 'SK',
  },
  {
    kind: 'notice',
    eyebrow: 'Notice',
    title: 'Library closes early Friday',
    body: 'West entrance locks at 6.',
    detail: 'Pass it on',
    author: 'AM',
  },
  {
    kind: 'event',
    eyebrow: 'Event',
    title: 'Calc II review table',
    body: 'Thursday at 6 · Student Center',
    detail: 'Thu · 6 PM',
    author: 'NP',
  },
]

export const CAMPUS_MOMENTS = [
  {
    index: '01',
    title: 'Find a ride',
    description: 'Get to campus together.',
    kind: 'ask',
  },
  {
    index: '02',
    title: 'Pass on a textbook',
    description: 'Give a book another semester.',
    kind: 'offer',
  },
  {
    index: '03',
    title: 'Share a heads-up',
    description: 'Pass along useful information.',
    kind: 'notice',
  },
  {
    index: '04',
    title: 'Gather the group',
    description: 'Turn an idea into a plan.',
    kind: 'event',
  },
]

export const KIND_LABELS = {
  ask: 'Ask',
  offer: 'Offer',
  notice: 'Notice',
  event: 'Event',
}
