import { useState, useMemo } from 'react'
import { useStore, useCircleIds } from '../data/store'
import PostCard from '../components/PostCard'
import PostDetailModal from '../components/PostDetailModal'

const serifFont = "'Playfair Display', Georgia, serif"
const font = "'Geist Variable', sans-serif"

const FILTERS = [
  { key: 'all',    label: 'All' },
  { key: 'ask',    label: 'Asks',    color: '#5b8dd9' },
  { key: 'offer',  label: 'Offers',  color: '#4a8c35' },
  { key: 'notice', label: 'Notices', color: '#c48a2a' },
  { key: 'event',  label: 'Events',  color: '#8b5ec4' },
]

export default function FeedPage() {
  const { posts, groups, currentUserId, blockedUsers, loaded } = useStore()
  const circleIds = useCircleIds()
  const [filter, setFilter] = useState('all')
  const [selectedPost, setSelectedPost] = useState(null)

  const visiblePosts = useMemo(() => {
    const myGroups = groups.filter(g => g.members.includes(currentUserId)).map(g => g.id)

    const visible = posts.filter(post => {
      if (blockedUsers.includes(post.authorId)) return false
      if (post.relayedBy === currentUserId) return false
      if (post.authorId === currentUserId && post.relayedBy) return false

      const isOwn = post.authorId === currentUserId
      const isFromCircle = circleIds.includes(post.authorId) && post.target === 'circle'
      const isRelayed = post.relayedBy && circleIds.includes(post.relayedBy)
      const isInMyGroup = post.target?.startsWith('group-') && myGroups.includes(post.target)

      return isOwn || isFromCircle || isRelayed || isInMyGroup
    })

    const seen = new Set()
    return visible.filter(post => {
      const key = `${post.authorId}:${post.title}:${post.relayedBy ?? ''}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }, [posts, groups, currentUserId, circleIds, blockedUsers])

  const filtered = filter === 'all'
    ? visiblePosts
    : visiblePosts.filter(p => p.kind === filter)

  if (!loaded) {
    return (
      <div style={{ padding: '36px 24px', textAlign: 'center', color: 'rgba(196,206,171,0.35)', fontFamily: font }}>
        Loading feed...
      </div>
    )
  }

  return (
    <div style={{ padding: '36px 24px 48px', maxWidth: '640px', margin: '0 auto' }}>
      <h1 style={{
        color: '#c4ceab',
        fontSize: '32px',
        fontWeight: 400,
        margin: '0 0 6px',
        fontFamily: serifFont,
      }}>
        Feed
      </h1>
      <p style={{ color: 'rgba(196,206,171,0.35)', fontSize: '14px', margin: '0 0 28px', fontFamily: font }}>
        Posts from your circle and groups
      </p>

      {/* Filter pills */}
      <div style={{
        display: 'flex',
        gap: '6px',
        marginBottom: '28px',
        overflowX: 'auto',
        paddingBottom: '4px',
      }}>
        {FILTERS.map(f => {
          const active = filter === f.key
          return (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: '8px 16px',
                borderRadius: '50px',
                border: active
                  ? `1px solid ${f.key === 'all' ? 'rgba(90,158,62,0.4)' : f.color + '50'}`
                  : '1px solid rgba(196,206,171,0.08)',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                background: active
                  ? (f.key === 'all' ? 'rgba(61,122,42,0.15)' : f.color + '15')
                  : 'rgba(196,206,171,0.03)',
                color: active
                  ? (f.key === 'all' ? '#7bae4e' : f.color)
                  : 'rgba(196,206,171,0.4)',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                fontFamily: font,
              }}
            >
              {f.label}
            </button>
          )
        })}
      </div>

      {/* Post list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {filtered.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '64px 24px',
            color: 'rgba(196,206,171,0.25)',
            fontSize: '14px',
            fontFamily: font,
          }}>
            <div style={{ fontSize: '36px', marginBottom: '12px', opacity: 0.4 }}>◉</div>
            No posts to show. Try a different filter or connect with more people!
          </div>
        ) : (
          filtered.map(post => (
            <PostCard
              key={post.id}
              post={post}
              onClick={() => setSelectedPost(post)}
            />
          ))
        )}
      </div>

      {selectedPost && (
        <PostDetailModal
          post={selectedPost}
          onClose={() => setSelectedPost(null)}
        />
      )}
    </div>
  )
}
