// PostDetailModal.jsx — Full-screen overlay that shows a post's details and its responses.
// Users can write and submit a response, or report/block the author from here.

import { useState } from 'react'
import { useStore, useDispatch } from '../data/store'
import {
  X, Clock, MapPin, Repeat2, MessageCircle,
  Flag, ShieldBan, Send, MoreHorizontal,
} from 'lucide-react'

const KIND_CONFIG = {
  ask:    { label: 'Ask',    bg: '#2563eb', dot: '#60a5fa' },
  offer:  { label: 'Offer',  bg: '#16a34a', dot: '#4ade80' },
  notice: { label: 'Notice', bg: '#d97706', dot: '#fbbf24' },
  event:  { label: 'Event',  bg: '#9333ea', dot: '#c084fc' },
}

export default function PostDetailModal({ post, onClose }) {
  const { users, currentUserId } = useStore()
  const dispatch = useDispatch()
  const [responseText, setResponseText] = useState('')
  const [showMenu, setShowMenu] = useState(false)
  const [reported, setReported] = useState(false)

  if (!post) return null

  const author = users.find(u => u.id === post.authorId)
  const kind = KIND_CONFIG[post.kind] ?? KIND_CONFIG.notice
  const relayer = post.relayedBy ? users.find(u => u.id === post.relayedBy) : null
  const isOwnPost = post.authorId === currentUserId

  function handleSendResponse() {
    if (!responseText.trim()) return
    dispatch({
      type: 'ADD_RESPONSE',
      postId: post.id,
      response: {
        userId: currentUserId,
        message: responseText.trim(),
        createdAt: new Date().toISOString(),
      },
    })
    setResponseText('')
  }

  function handleBlock() {
    dispatch({ type: 'BLOCK_USER', userId: post.authorId })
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
        background: 'rgba(0,0,0,0.75)',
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
          background: 'rgba(14,14,14,0.95)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '22px',
          width: '100%',
          maxWidth: '560px',
          maxHeight: '85vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        }}
      >
        {/* Header bar */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '16px 20px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}>
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
            background: `${kind.bg}18`,
            border: `1px solid ${kind.bg}30`,
            color: kind.dot,
            padding: '5px 12px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 600,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
          }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: kind.dot }} />
            {kind.label}
          </span>

          <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
            {!isOwnPost && (
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setShowMenu(!showMenu)}
                  style={{
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '10px',
                    padding: '7px 9px',
                    color: 'rgba(255,255,255,0.5)',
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
                    background: 'rgba(22,22,22,0.98)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.1)',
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
                        color: '#fbbf24',
                        cursor: 'pointer',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: 500,
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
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
                        color: '#f87171',
                        cursor: 'pointer',
                        borderRadius: '10px',
                        fontSize: '13px',
                        fontWeight: 500,
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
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
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '10px',
                padding: '7px',
                color: 'rgba(255,255,255,0.5)',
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
              background: 'rgba(251,191,36,0.08)',
              border: '1px solid rgba(251,191,36,0.2)',
              borderRadius: '12px',
              padding: '12px 16px',
              marginBottom: '18px',
              color: '#fbbf24',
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
              color: 'rgba(129,193,75,0.8)',
            }}>
              <Repeat2 size={13} />
              <span>Relayed by {relayer.name}</span>
            </div>
          )}

          {/* Author info */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <div style={{
              width: '44px',
              height: '44px',
              borderRadius: '14px',
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              flexShrink: 0,
            }}>
              {author?.avatar ?? '⚪'}
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 600, fontSize: '15px' }}>{author?.name}</div>
              <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '13px' }}>{author?.handle}</div>
            </div>
          </div>

          <h2 style={{ color: '#fff', fontSize: '20px', fontWeight: 700, margin: '0 0 10px', lineHeight: '1.3' }}>
            {post.title}
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14.5px', lineHeight: '1.7', margin: '0 0 20px' }}>
            {post.body}
          </p>

          {post.kind === 'event' && post.eventDate && (
            <div style={{
              background: 'rgba(147,51,234,0.08)',
              border: '1px solid rgba(147,51,234,0.15)',
              borderRadius: '14px',
              padding: '14px 16px',
              marginBottom: '20px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#c084fc', fontSize: '13px', fontWeight: 500, marginBottom: post.eventLocation ? '8px' : 0 }}>
                <Clock size={14} />
                {new Date(post.eventDate).toLocaleDateString('en-US', {
                  weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
                })}
              </div>
              {post.eventLocation && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#c084fc', fontSize: '13px', fontWeight: 500 }}>
                  <MapPin size={14} />
                  {post.eventLocation}
                </div>
              )}
            </div>
          )}

          {/* Responses */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '18px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              color: 'rgba(255,255,255,0.4)', fontSize: '13px', fontWeight: 600, marginBottom: '14px',
              letterSpacing: '0.02em',
            }}>
              <MessageCircle size={14} />
              {post.responses.length} {post.responses.length === 1 ? 'Response' : 'Responses'}
            </div>

            {post.responses.length === 0 && (
              <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '13px', fontStyle: 'italic' }}>
                No responses yet. Be the first!
              </p>
            )}

            {post.responses.map((resp, i) => {
              const respUser = users.find(u => u.id === resp.userId)
              return (
                <div key={i} style={{
                  background: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  borderRadius: '14px',
                  padding: '14px',
                  marginBottom: '8px',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                    <div style={{
                      width: '26px',
                      height: '26px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.06)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                    }}>
                      {respUser?.avatar ?? '⚪'}
                    </div>
                    <span style={{ color: '#fff', fontSize: '13px', fontWeight: 600 }}>
                      {respUser?.name ?? 'Unknown'}
                    </span>
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: '13.5px', lineHeight: '1.5', margin: 0 }}>
                    {resp.message}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Response input */}
        <div style={{
          borderTop: '1px solid rgba(255,255,255,0.06)',
          padding: '14px 18px',
          display: 'flex',
          gap: '10px',
          background: 'rgba(0,0,0,0.3)',
        }}>
          <input
            type="text"
            placeholder="Write a response..."
            value={responseText}
            onChange={e => setResponseText(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSendResponse()}
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              padding: '11px 14px',
              color: '#fff',
              fontSize: '13.5px',
              outline: 'none',
            }}
          />
          <button
            onClick={handleSendResponse}
            disabled={!responseText.trim()}
            style={{
              background: responseText.trim() ? '#2E933C' : 'rgba(255,255,255,0.06)',
              border: 'none',
              borderRadius: '12px',
              padding: '11px 14px',
              color: responseText.trim() ? '#fff' : 'rgba(255,255,255,0.25)',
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
