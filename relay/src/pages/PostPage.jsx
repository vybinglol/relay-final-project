import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore, useDispatch } from '../data/store'
import { HelpCircle, Gift, Megaphone, CalendarDays, Send } from 'lucide-react'

const serifFont = "'Playfair Display', Georgia, serif"
const font = "'Geist Variable', sans-serif"

const KINDS = [
  { key: 'ask',    label: 'Ask',    icon: HelpCircle,   color: '#5b8dd9', desc: 'You need something' },
  { key: 'offer',  label: 'Offer',  icon: Gift,         color: '#4a8c35', desc: 'You have something to give' },
  { key: 'notice', label: 'Notice', icon: Megaphone,     color: '#c48a2a', desc: 'Info worth sharing' },
  { key: 'event',  label: 'Event',  icon: CalendarDays,  color: '#8b5ec4', desc: 'Something happening soon' },
]

export default function PostPage() {
  const { groups, currentUserId } = useStore()
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const [kind, setKind] = useState(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [target, setTarget] = useState('circle')
  const [eventDate, setEventDate] = useState('')
  const [eventLocation, setEventLocation] = useState('')
  const [published, setPublished] = useState(false)

  const myGroups = groups.filter(g => g.members.includes(currentUserId))

  function handlePublish() {
    if (!kind || !title.trim() || !body.trim()) return

    const post = {
      id: `post-${Date.now()}`,
      authorId: currentUserId,
      kind,
      title: title.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
      target,
      relayedBy: null,
      responses: [],
    }

    if (kind === 'event') {
      post.eventDate = eventDate || null
      post.eventLocation = eventLocation || null
    }

    dispatch({ type: 'ADD_POST', post })
    setPublished(true)
    setTimeout(() => navigate('/feed'), 1200)
  }

  if (published) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '60vh',
        gap: '14px',
      }}>
        <div style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'rgba(90,158,62,0.1)',
          border: '1px solid rgba(90,158,62,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '28px',
          color: '#7bae4e',
        }}>
          ✓
        </div>
        <p style={{ color: '#7bae4e', fontSize: '18px', fontWeight: 600, fontFamily: font }}>
          Published!
        </p>
        <p style={{ color: 'rgba(196,206,171,0.3)', fontSize: '13px', fontFamily: font }}>
          Redirecting to feed...
        </p>
      </div>
    )
  }

  return (
    <div style={{ padding: '36px 24px 48px', maxWidth: '560px', margin: '0 auto' }}>
      <h1 style={{
        color: '#c4ceab',
        fontSize: '32px',
        fontWeight: 400,
        margin: '0 0 6px',
        fontFamily: serifFont,
      }}>
        New Post
      </h1>
      <p style={{ color: 'rgba(196,206,171,0.35)', fontSize: '14px', margin: '0 0 28px', fontFamily: font }}>
        What do you want to share?
      </p>

      {/* Post type selector */}
      <label style={labelStyle}>Post type</label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '28px' }}>
        {KINDS.map(k => {
          const Icon = k.icon
          const selected = kind === k.key
          return (
            <button
              key={k.key}
              onClick={() => setKind(k.key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                borderRadius: '18px',
                border: selected ? `1.5px solid ${k.color}50` : '1.5px solid rgba(196,206,171,0.07)',
                background: selected ? `${k.color}10` : '#111111',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => {
                if (!selected) {
                  e.currentTarget.style.background = '#1a1a1a'
                  e.currentTarget.style.borderColor = 'rgba(196,206,171,0.12)'
                }
              }}
              onMouseLeave={e => {
                if (!selected) {
                  e.currentTarget.style.background = '#111111'
                  e.currentTarget.style.borderColor = 'rgba(196,206,171,0.07)'
                }
              }}
            >
              <div style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: `${k.color}15`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <Icon size={18} style={{ color: k.color }} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ color: '#e8eee0', fontSize: '14px', fontWeight: 600, fontFamily: font }}>{k.label}</div>
                <div style={{ color: 'rgba(196,206,171,0.35)', fontSize: '11.5px', fontFamily: font }}>{k.desc}</div>
              </div>
            </button>
          )
        })}
      </div>

      {kind && (
        <>
          <label style={labelStyle}>Title</label>
          <input
            type="text"
            placeholder="What's this about?"
            value={title}
            onChange={e => setTitle(e.target.value)}
            maxLength={100}
            style={inputStyle}
          />

          <label style={labelStyle}>Details</label>
          <textarea
            placeholder="Add more context..."
            value={body}
            onChange={e => setBody(e.target.value)}
            rows={4}
            style={{ ...inputStyle, resize: 'vertical', minHeight: '100px' }}
          />

          {kind === 'event' && (
            <>
              <label style={labelStyle}>Date & time</label>
              <input
                type="datetime-local"
                value={eventDate}
                onChange={e => setEventDate(e.target.value)}
                style={{ ...inputStyle, colorScheme: 'dark' }}
              />

              <label style={labelStyle}>Location</label>
              <input
                type="text"
                placeholder="Where is it happening?"
                value={eventLocation}
                onChange={e => setEventLocation(e.target.value)}
                style={inputStyle}
              />
            </>
          )}

          <label style={labelStyle}>Post to</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '28px' }}>
            <button
              onClick={() => setTarget('circle')}
              style={pillStyle(target === 'circle')}
            >
              ◉ My Circle
            </button>
            {myGroups.map(g => (
              <button
                key={g.id}
                onClick={() => setTarget(g.id)}
                style={pillStyle(target === g.id)}
              >
                {g.emoji} {g.name}
              </button>
            ))}
          </div>

          {target === 'circle' && (
            <div style={{
              background: 'rgba(90,158,62,0.06)',
              border: '1px solid rgba(90,158,62,0.12)',
              borderRadius: '14px',
              padding: '12px 16px',
              marginBottom: '24px',
              color: 'rgba(123,174,78,0.8)',
              fontSize: '12.5px',
              lineHeight: '1.6',
              fontFamily: font,
            }}>
              Circle posts can be relayed one hop — your connections&apos; connections may see it too.
            </div>
          )}

          <button
            onClick={handlePublish}
            disabled={!title.trim() || !body.trim()}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              width: '100%',
              padding: '14px',
              borderRadius: '50px',
              border: 'none',
              fontSize: '13px',
              fontWeight: 600,
              cursor: title.trim() && body.trim() ? 'pointer' : 'default',
              background: title.trim() && body.trim() ? '#3d7a2a' : 'rgba(196,206,171,0.06)',
              color: title.trim() && body.trim() ? '#fff' : 'rgba(196,206,171,0.25)',
              transition: 'all 0.2s',
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              fontFamily: font,
            }}
          >
            <Send size={16} />
            Publish
          </button>
        </>
      )}
    </div>
  )
}

const labelStyle = {
  color: 'rgba(196,206,171,0.4)',
  fontSize: '11px',
  fontWeight: 600,
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  marginBottom: '8px',
  marginTop: '4px',
  display: 'block',
  fontFamily: "'Geist Variable', sans-serif",
}

const inputStyle = {
  width: '100%',
  background: 'rgba(196,206,171,0.04)',
  border: '1px solid rgba(196,206,171,0.08)',
  borderRadius: '14px',
  padding: '13px 16px',
  color: '#e8eee0',
  fontSize: '14px',
  outline: 'none',
  marginBottom: '16px',
  boxSizing: 'border-box',
  fontFamily: "'Geist Variable', sans-serif",
  transition: 'border-color 0.2s, box-shadow 0.2s',
}

function pillStyle(active) {
  return {
    padding: '8px 16px',
    borderRadius: '50px',
    border: active ? '1px solid rgba(61,122,42,0.4)' : '1px solid rgba(196,206,171,0.08)',
    background: active ? 'rgba(61,122,42,0.12)' : 'rgba(196,206,171,0.03)',
    color: active ? '#7bae4e' : 'rgba(196,206,171,0.4)',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: "'Geist Variable', sans-serif",
    letterSpacing: '0.03em',
  }
}
