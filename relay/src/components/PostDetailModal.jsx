import { useState } from 'react'
import { useStore, useCircleIds } from '../data/store'
import {
  X, Clock, MapPin, Repeat2, MessageCircle,
  Flag, ShieldBan, Send, MoreHorizontal, UserPlus,
} from 'lucide-react'

const font = "'Geist Variable', sans-serif"

const KIND_CONFIG = {
  ask:    { label: 'Ask',    bg: '#5b8dd9', dot: '#7ea8e6' },
  offer:  { label: 'Offer',  bg: '#4a8c35', dot: '#7bae4e' },
  notice: { label: 'Notice', bg: '#c48a2a', dot: '#d4a94a' },
  event:  { label: 'Event',  bg: '#8b5ec4', dot: '#a883d4' },
}

export default function PostDetailModal({ post, onClose }) {
  const { users, currentUserId, addResponse, blockUser, relayPost, sendRequestToUser } = useStore()
  const circleIds = useCircleIds()
  const [responseText, setResponseText] = useState('')
  const [showMenu, setShowMenu] = useState(false)
  const [reported, setReported] = useState(false)

  if (!post) return null

  const author = users.find(u => u.id === post.authorId)
  const kind = KIND_CONFIG[post.kind] ?? KIND_CONFIG.notice
  const relayer = post.relayedBy ? users.find(u => u.id === post.relayedBy) : null
  const isOwnPost = post.authorId === currentUserId
  const canRelay = !isOwnPost && !post.relayedBy
  const canConnect = !isOwnPost && post.relayedBy && !circleIds.includes(post.authorId)
  const [relayed, setRelayed] = useState(false)
  const [connectStatus, setConnectStatus] = useState(null)
  const [sending, setSending] = useState(false)

  async function handleSendResponse() {
    if (!responseText.trim() || sending) return
    setSending(true)
    await addResponse(post.id, responseText.trim())
    setResponseText('')
    setSending(false)
  }

  async function handleBlock() {
    await blockUser(post.authorId)
    onClose()
  }

  function handleReport() {
    setReported(true)
    setShowMenu(false)
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        background: 'rgba(13,18,14,0.8)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#111111',
          border: '1px solid rgba(196,206,171,0.1)',
          borderRadius: '24px',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
          fontFamily: font,
        }}
      >
        {/* Header bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 20px',
          borderBottom: '1px solid rgba(196,206,171,0.06)',
        }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: `${kind.bg}18`,
            border: `1px solid ${kind.bg}30`,
            color: kind.dot,
            padding: '5px 12px',
            borderRadius: '50px',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: kind.dot }} />
            {kind.label}
          </span>

          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {canRelay && (
              <button
                onClick={async () => {
                  await relayPost(post)
                  setRelayed(true)
                }}
                disabled={relayed}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: relayed ? 'rgba(123,174,78,0.12)' : 'rgba(123,174,78,0.08)',
                  border: `1px solid ${relayed ? 'rgba(123,174,78,0.3)' : 'rgba(123,174,78,0.15)'}`,
                  borderRadius: '50px',
                  padding: '7px 14px',
                  color: relayed ? '#7bae4e' : 'rgba(123,174,78,0.8)',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: relayed ? 'default' : 'pointer',
                  transition: 'all 0.2s',
                  letterSpacing: '0.03em',
                  fontFamily: font,
                }}
              >
                <Repeat2 size={14} />
                {relayed ? 'Relayed!' : 'Relay'}
              </button>
            )}
            {!isOwnPost && (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  style={{
                    background: 'rgba(196,206,171,0.06)',
                    border: '1px solid rgba(196,206,171,0.08)',
                    borderRadius: '10px',
                    padding: '7px 9px',
                    color: 'rgba(196,206,171,0.5)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    transition: 'all 0.2s',
                  }}
                >
                  <MoreHorizontal size={16} />
                </button>

                {showMenu && (
                  <div style={{
                    position: 'absolute',
                    right: 0,
                    top: '100%',
                    marginTop: '6px',
                    background: 'rgba(20,26,19,0.98)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(196,206,171,0.1)',
                    borderRadius: '14px',
                    padding: '4px',
                    minWidth: '170px',
                    zIndex: 10,
                    boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
                  }}>
                    <button
                      onClick={handleReport}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        padding: '10px 14px',
                        background: 'none',
                        border: 'none',
                        color: '#d4a94a',
                        cursor: 'pointer',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: 500,
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,206,171,0.05)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <Flag size={14} /> Report post
                    </button>
                    <button
                      onClick={handleBlock}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        width: '100%',
                        padding: '10px 14px',
                        background: 'none',
                        border: 'none',
                        color: '#e07070',
                        cursor: 'pointer',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: 500,
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,206,171,0.05)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <ShieldBan size={14} /> Block user
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              onClick={onClose}
              style={{
                background: 'rgba(196,206,171,0.06)',
                border: '1px solid rgba(196,206,171,0.08)',
                borderRadius: '10px',
                padding: '7px',
                color: 'rgba(196,206,171,0.5)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                transition: 'all 0.2s',
              }}
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '22px' }}>
          {reported && (
            <div style={{
              background: 'rgba(196,138,42,0.08)',
              border: '1px solid rgba(196,138,42,0.2)',
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '18px',
              color: '#d4a94a',
              fontSize: '13px',
              fontWeight: 500,
            }}>
              Post reported. Thanks for helping keep Relay safe.
            </div>
          )}

          {relayer && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              marginBottom: '14px', fontSize: '12px', fontWeight: 500,
              color: 'rgba(123,174,78,0.8)',
            }}>
              <Repeat2 size={13} />
              <span>Relayed by {relayer.name}</span>
            </div>
          )}

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '14px',
                background: 'rgba(196,206,171,0.06)',
                border: '1px solid rgba(196,206,171,0.08)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '24px',
                flexShrink: 0,
              }}>
                {author?.avatar ?? '⚪'}
              </div>
              <div>
                <div style={{ color: '#e8eee0', fontWeight: 600, fontSize: '15px' }}>{author?.name}</div>
                <div style={{ color: 'rgba(196,206,171,0.35)', fontSize: '13px' }}>{author?.handle}</div>
              </div>
            </div>
            {canConnect && (
              <button
                onClick={async () => {
                  if (connectStatus) return
                  const result = await sendRequestToUser(post.authorId)
                  setConnectStatus(result)
                }}
                disabled={!!connectStatus}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: connectStatus === 'sent' ? 'rgba(123,174,78,0.12)' : 'rgba(61,122,42,0.15)',
                  border: `1px solid ${connectStatus === 'sent' ? 'rgba(123,174,78,0.3)' : 'rgba(61,122,42,0.3)'}`,
                  borderRadius: '50px',
                  padding: '8px 14px',
                  color: connectStatus === 'sent' ? '#7bae4e' : '#7bae4e',
                  fontSize: '12px',
                  fontWeight: 600,
                  cursor: connectStatus ? 'default' : 'pointer',
                  transition: 'all 0.2s',
                  letterSpacing: '0.03em',
                  fontFamily: font,
                  flexShrink: 0,
                }}
              >
                <UserPlus size={14} />
                {connectStatus === 'sent' ? 'Request sent'
                  : connectStatus === 'accepted' ? 'Connected!'
                  : connectStatus === 'already_sent' ? 'Pending'
                  : 'Connect'}
              </button>
            )}
          </div>

          <h2 style={{ color: '#e8eee0', fontSize: '20px', fontWeight: 700, margin: '0 0 10px', lineHeight: '1.3' }}>
            {post.title}
          </h2>
          <p style={{ color: 'rgba(196,206,171,0.55)', fontSize: '14.5px', lineHeight: '1.7', margin: '0 0 20px' }}>
            {post.body}
          </p>

          {post.kind === 'event' && post.eventDate && (
            <div style={{
              background: 'rgba(139,94,196,0.08)',
              border: '1px solid rgba(139,94,196,0.15)',
              borderRadius: '14px',
              padding: '14px 16px',
              marginBottom: '20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#a883d4', fontSize: '13px', fontWeight: 500, marginBottom: post.eventLocation ? '8px' : 0 }}>
                <Clock size={14} />
                {new Date(post.eventDate).toLocaleDateString('en-US', {
                  weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
                })}
              </div>
              {post.eventLocation && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#a883d4', fontSize: '13px', fontWeight: 500 }}>
                  <MapPin size={14} />
                  {post.eventLocation}
                </div>
              )}
            </div>
          )}

          {/* Responses */}
          <div style={{ borderTop: '1px solid rgba(196,206,171,0.06)', paddingTop: '18px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              color: 'rgba(196,206,171,0.4)', fontSize: '13px', fontWeight: 600, marginBottom: '14px',
              letterSpacing: '0.02em',
            }}>
              <MessageCircle size={14} />
              {post.responses.length} {post.responses.length === 1 ? 'Response' : 'Responses'}
            </div>

            {post.responses.length === 0 && (
              <p style={{ color: 'rgba(196,206,171,0.25)', fontSize: '13px', fontStyle: 'italic' }}>
                No responses yet. Be the first!
              </p>
            )}

            {post.responses.map((resp, i) => {
              const respUser = users.find(u => u.id === resp.userId)
              return (
                <div key={i} style={{
                  background: '#1a1a1a',
                  border: '1px solid rgba(196,206,171,0.08)',
                  borderRadius: '14px',
                  padding: '14px',
                  marginBottom: '8px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <div style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '8px',
                      background: 'rgba(196,206,171,0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                    }}>
                      {respUser?.avatar ?? '⚪'}
                    </div>
                    <span style={{ color: '#e8eee0', fontSize: '13px', fontWeight: 600 }}>
                      {respUser?.name ?? 'Unknown'}
                    </span>
                  </div>
                  <p style={{ color: 'rgba(196,206,171,0.5)', fontSize: '13.5px', lineHeight: '1.5', margin: 0 }}>
                    {resp.message}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Response input */}
        <div style={{
          borderTop: '1px solid rgba(196,206,171,0.06)',
          padding: '14px 18px',
          display: 'flex',
          gap: '10px',
          background: 'rgba(13,18,14,0.5)',
        }}>
          <input
            type="text"
            placeholder="Write a response..."
            value={responseText}
            onChange={e => setResponseText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSendResponse()}
            style={{
              flex: 1,
              background: 'rgba(196,206,171,0.05)',
              border: '1px solid rgba(196,206,171,0.08)',
              borderRadius: '14px',
              padding: '11px 14px',
              color: '#e8eee0',
              fontSize: '13.5px',
              outline: 'none',
            }}
          />
          <button
            onClick={handleSendResponse}
            disabled={!responseText.trim()}
            style={{
              background: responseText.trim() ? '#3d7a2a' : 'rgba(196,206,171,0.06)',
              border: 'none',
              borderRadius: '14px',
              padding: '11px 14px',
              color: responseText.trim() ? '#fff' : 'rgba(196,206,171,0.25)',
              cursor: responseText.trim() ? 'pointer' : 'default',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}
