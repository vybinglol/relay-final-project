// FeedPage.jsx — The main feed showing posts from your circle and groups.
// Posts from your direct connections appear here, plus relayed posts (one hop).
// You can filter by post kind (Ask, Offer, Notice, Event) or see everything.

import { useState, useMemo } from 'react'
import { useStore, useCircleIds } from '../data/store'
import PostCard from '../components/PostCard'
import PostDetailModal from '../components/PostDetailModal'

const FILTERS = [
  { key: 'all',    label: 'All' },
  { key: 'ask',    label: 'Asks',    color: '#2563eb' },
  { key: 'offer',  label: 'Offers',  color: '#16a34a' },
  { key: 'notice', label: 'Notices', color: '#d97706' },
  { key: 'event',  label: 'Events',  color: '#9333ea' },
]

export default function FeedPage() {
  const { posts, groups, currentUserId, blockedUsers } = useStore()
  const circleIds = useCircleIds()
  const [filter, setFilter] = useState('all')
  const [selectedPost, setSelectedPost] = useState(null)

  const visiblePosts = useMemo(() => {
    const myGroups = groups.filter(g => g.members.includes(currentUserId)).map(g => g.id)

    return posts.filter(post => {
      if (blockedUsers.includes(post.authorId)) return false

      const isOwn = post.authorId === currentUserId
      const isFromCircle = circleIds.includes(post.authorId) && post.target === 'circle'
      const isRelayed = post.relayedBy && circleIds.includes(post.relayedBy)
      const isInMyGroup = post.target?.startsWith('group-') && myGroups.includes(post.target)

      return isOwn || isFromCircle || isRelayed || isInMyGroup
    })
  }, [posts, groups, currentUserId, circleIds, blockedUsers])

  const filtered = filter === 'all'
    ? visiblePosts
    : visiblePosts.filter(p => p.kind === filter)

  return (
    <div style={{ padding: '32px 24px 48px', maxWidth: '640px', margin: '0 auto' }}>
      {/* Page header */}
      <h1 style={{
        color: '#fff',
        fontSize: '28px',
        fontWeight: 700,
        margin: '0 0 4px',
        fontFamily: "'Common Place Demo', system-ui, sans-serif",
        letterSpacing: '0.01em',
      }}>
        Feed
      </h1>
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '14px', margin: '0 0 24px', letterSpacing: '0.01em' }}>
        Posts from your circle and groups
      </p>

      {/* Filter pills */}
      <div style={{
        display: 'flex',
        gap: '6px',
        marginBottom: '24px',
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
                padding: '7px 15px',
                borderRadius: '10px',
                border: active
                  ? `1px solid ${f.key === 'all' ? 'rgba(129,193,75,0.4)' : f.color + '50'}`
                  : '1px solid rgba(255,255,255,0.08)',
                fontSize: '12.5px',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                background: active
                  ? (f.key === 'all' ? 'rgba(46,147,60,0.15)' : f.color + '15')
                  : 'rgba(255,255,255,0.03)',
                color: active
                  ? (f.key === 'all' ? '#81C14B' : f.color.replace('#', '#'))
                  : 'rgba(255,255,255,0.45)',
                letterSpacing: '0.03em',
                backdropFilter: 'blur(8px)',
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
            color: 'rgba(255,255,255,0.25)',
            fontSize: '14px',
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
