import { useState } from 'react'
import { useStore } from '../data/store'
import { Clock, MapPin, MessageCircle, Repeat2 } from 'lucide-react'

const font = "'Geist Variable', sans-serif"

const KIND_CONFIG = {
  ask:    { label: 'Ask',    bg: '#5b8dd9', dot: '#7ea8e6' },
  offer:  { label: 'Offer',  bg: '#4a8c35', dot: '#7bae4e' },
  notice: { label: 'Notice', bg: '#c48a2a', dot: '#d4a94a' },
  event:  { label: 'Event',  bg: '#8b5ec4', dot: '#a883d4' },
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
  const { users, groups, currentUserId, relayPost } = useStore()
  const [relaying, setRelaying] = useState(false)

  const author = users.find(u => u.id === post.authorId)
  const kind = KIND_CONFIG[post.kind] ?? KIND_CONFIG.notice
  const relayer = post.relayedBy ? users.find(u => u.id === post.relayedBy) : null
  const targetGroup = post.target?.startsWith('group-')
    ? groups.find(g => g.id === post.target)
    : null
  const canRelay = post.authorId !== currentUserId && !post.relayedBy

  return (
    <button
      onClick={onClick}
      className="w-full text-left"
      style={{
        background: '#111111',
        border: '1px solid rgba(196,206,171,0.1)',
        borderRadius: '20px',
        padding: '20px 22px',
        cursor: 'pointer',
        transition: 'all 0.25s ease',
        fontFamily: font,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = '#1a1a1a'
        e.currentTarget.style.borderColor = 'rgba(90,158,62,0.2)'
        e.currentTarget.style.transform = 'translateY(-2px)'
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.3)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = '#1c2127'
        e.currentTarget.style.borderColor = 'rgba(196,206,171,0.1)'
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
          color: 'rgba(123,174,78,0.8)',
          letterSpacing: '0.02em',
        }}>
          <Repeat2 size={13} />
          <span>Relayed by {relayer.name}</span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
          <div style={{
            width: '38px',
            height: '38px',
            borderRadius: '12px',
            background: 'rgba(196,206,171,0.06)',
            border: '1px solid rgba(196,206,171,0.08)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            flexShrink: 0,
          }}>
            {author?.avatar ?? '⚪'}
          </div>
          <div>
            <div style={{ color: '#e8eee0', fontWeight: 600, fontSize: '14px', letterSpacing: '0.01em' }}>{author?.name ?? 'Unknown'}</div>
            <div style={{ color: 'rgba(196,206,171,0.35)', fontSize: '12px' }}>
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
          borderRadius: '50px',
          fontSize: '10px',
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          flexShrink: 0,
        }}>
          <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: kind.dot }} />
          {kind.label}
        </span>
      </div>

      <h3 style={{ color: '#e8eee0', fontSize: '16px', fontWeight: 600, margin: '0 0 6px', lineHeight: '1.4' }}>
        {post.title}
      </h3>

      <p style={{
        color: 'rgba(196,206,171,0.5)',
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
          color: '#a883d4',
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

      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: '12px',
        color: 'rgba(196,206,171,0.3)',
        paddingTop: '12px',
        borderTop: '1px solid rgba(196,206,171,0.05)',
      }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
          {targetGroup ? `${targetGroup.emoji} ${targetGroup.name}` : '◉ Circle'}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          {canRelay && !relaying && (
            <span
              role="button"
              tabIndex={0}
              onClick={e => {
                e.stopPropagation()
                setRelaying(true)
                relayPost(post)
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                color: 'rgba(123,174,78,0.5)',
                cursor: 'pointer',
                transition: 'color 0.2s',
              }}
              onMouseEnter={e => e.currentTarget.style.color = '#7bae4e'}
              onMouseLeave={e => e.currentTarget.style.color = 'rgba(123,174,78,0.5)'}
            >
              <Repeat2 size={14} /> Relay
            </span>
          )}
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <MessageCircle size={13} />
            {post.responses.length}
          </span>
        </div>
      </div>
    </button>
  )
}
