// PostCard.jsx — A single post card shown in the feed.
// Displays the post kind badge, author info, content, relay info, and response count.
// Clicking the card opens the post detail modal.

import { useStore } from '../data/store'
import { Clock, MapPin, MessageCircle, Repeat2 } from 'lucide-react'

const KIND_CONFIG = {
  ask:    { label: 'Ask',    bg: '#2563eb', dot: '#60a5fa' },
  offer:  { label: 'Offer',  bg: '#16a34a', dot: '#4ade80' },
  notice: { label: 'Notice', bg: '#d97706', dot: '#fbbf24' },
  event:  { label: 'Event',  bg: '#9333ea', dot: '#c084fc' },
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return `${days}d ago`
}

export default function PostCard({ post, onClick }) {
  const { users, groups } = useStore()

  const author = users.find(u => u.id === post.authorId)
  const kind = KIND_CONFIG[post.kind] ?? KIND_CONFIG.notice
  const relayer = post.relayedBy ? users.find(u => u.id === post.relayedBy) : null
  const targetGroup = post.target?.startsWith('group-')
    ? groups.find(g => g.id === post.target)
    : null

  return (
    <button
      onClick={onClick}
      className="w-full text-left"
      style={{
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '18px',
        padding: '20px 22px',
        cursor: 'pointer',
        transition: 'all 0.25s ease',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(129,193,75,0.05)'
        e.currentTarget.style.borderColor = 'rgba(129,193,75,0.18)'
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      {relayer && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          marginBottom: '12px',
          fontSize: '12px',
          fontWeight: 500,
          color: 'rgba(129,193,75,0.8)',
          letterSpacing: '0.02em',
        }}>
          <Repeat2 size={13} />
          <span>Relayed by {relayer.name}</span>
        </div>
      )}

      {/* Top row: author + kind badge */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '12px',
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            flexShrink: 0,
          }}>
            {author?.avatar ?? '⚪'}
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px', letterSpacing: '0.01em' }}>{author?.name ?? 'Unknown'}</div>
            <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>
              {author?.handle} · {timeAgo(post.createdAt)}
            </div>
          </div>
        </div>

        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          background: `${kind.bg}18`,
          border: `1px solid ${kind.bg}30`,
          color: kind.dot,
          padding: '4px 10px',
          borderRadius: '8px',
          fontSize: '11px',
          fontWeight: 600,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          flexShrink: 0,
        }}>
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: kind.dot }} />
          {kind.label}
        </span>
      </div>

      <h3 style={{ color: '#fff', fontSize: '16px', fontWeight: 600, margin: '0 0 6px', lineHeight: '1.4' }}>
        {post.title}
      </h3>

      <p style={{
        color: 'rgba(255,255,255,0.55)',
        fontSize: '13.5px',
        lineHeight: '1.6',
        margin: '0 0 14px',
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {post.body}
      </p>

      {post.kind === 'event' && post.eventDate && (
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '14px',
          marginBottom: '14px',
          fontSize: '12px',
          color: '#c084fc',
        }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <Clock size={12} />
            {new Date(post.eventDate).toLocaleDateString('en-US', {
              month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
            })}
          </span>
          {post.eventLocation && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <MapPin size={12} />
              {post.eventLocation}
            </span>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '12px',
        color: 'rgba(255,255,255,0.3)',
        paddingTop: '12px',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          {targetGroup ? `${targetGroup.emoji} ${targetGroup.name}` : '◉ Circle'}
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          <MessageCircle size={13} />
          {post.responses.length}
        </span>
      </div>
    </button>
  )
}
