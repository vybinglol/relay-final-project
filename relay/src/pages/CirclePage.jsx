// CirclePage.jsx — Manage your circle (direct connections).
// Shows your connection code for sharing, lets you enter someone else's code,
// lists your current connections, and shows incoming connection requests.

import { useState } from 'react'
import { useStore, useDispatch, useCurrentUser, useCircleIds } from '../data/store'
import { Copy, Check, UserPlus, UserMinus, X, CheckCircle2 } from 'lucide-react'

export default function CirclePage() {
  const { users, connections, connectionRequests, currentUserId } = useStore()
  const dispatch = useDispatch()
  const currentUser = useCurrentUser()
  const circleIds = useCircleIds()

  const [codeInput, setCodeInput] = useState('')
  const [copied, setCopied] = useState(false)
  const [connectResult, setConnectResult] = useState(null)

  const circleMembers = circleIds.map(id => {
    const user = users.find(u => u.id === id)
    const conn = connections.find(
      c =>
        (c.userId === currentUserId && c.connectedUserId === id) ||
        (c.userId === id && c.connectedUserId === currentUserId)
    )
    return { user, connectionId: conn?.id }
  }).filter(m => m.user)

  const incoming = connectionRequests
    .filter(r => r.toUserId === currentUserId)
    .map(r => ({
      ...r,
      fromUser: users.find(u => u.id === r.fromUserId),
    }))
    .filter(r => r.fromUser)

  function handleCopyCode() {
    navigator.clipboard.writeText(currentUser.connectionCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleConnect() {
    const code = codeInput.trim().toUpperCase()
    if (!code) return

    const targetUser = users.find(u => u.connectionCode === code)
    if (!targetUser) {
      setConnectResult({ ok: false, message: 'No user found with that code.' })
      return
    }
    if (targetUser.id === currentUserId) {
      setConnectResult({ ok: false, message: "That's your own code!" })
      return
    }
    if (circleIds.includes(targetUser.id)) {
      setConnectResult({ ok: false, message: `You're already connected with ${targetUser.name}.` })
      return
    }

    dispatch({ type: 'SEND_REQUEST', code })
    setConnectResult({ ok: true, message: `Connected with ${targetUser.name}!` })
    setCodeInput('')
    setTimeout(() => setConnectResult(null), 3000)
  }

  return (
    <div style={{ padding: '32px 24px 48px', maxWidth: '560px', margin: '0 auto' }}>
      <h1 style={{
        color: '#fff',
        fontSize: '28px',
        fontWeight: 700,
        margin: '0 0 4px',
        fontFamily: "'Common Place Demo', system-ui, sans-serif",
      }}>
        Circle
      </h1>
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '14px', margin: '0 0 28px' }}>
        Your direct connections — {circleMembers.length} {circleMembers.length === 1 ? 'person' : 'people'}
      </p>

      {/* Your connection code */}
      <div style={{
        background: 'rgba(129,193,75,0.06)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(129,193,75,0.15)',
        borderRadius: '18px',
        padding: '22px',
        marginBottom: '16px',
      }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 10px' }}>
          Your connection code
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span style={{
            color: '#81C14B',
            fontSize: '28px',
            fontWeight: 700,
            letterSpacing: '0.08em',
            fontFamily: 'monospace',
          }}>
            {currentUser?.connectionCode}
          </span>
          <button
            onClick={handleCopyCode}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(129,193,75,0.12)',
              border: '1px solid rgba(129,193,75,0.25)',
              borderRadius: '10px',
              padding: '7px 12px',
              color: '#81C14B',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12.5px', margin: '12px 0 0' }}>
          Share this code with someone to connect on Relay.
        </p>
      </div>

      {/* Enter someone's code */}
      <div style={{
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '18px',
        padding: '22px',
        marginBottom: '32px',
      }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', margin: '0 0 12px' }}>
          Connect with someone
        </p>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            placeholder="Enter their code (e.g. RLY-9X4M)"
            value={codeInput}
            onChange={e => setCodeInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleConnect()}
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              padding: '11px 14px',
              color: '#fff',
              fontSize: '14px',
              outline: 'none',
              fontFamily: 'monospace',
              letterSpacing: '0.05em',
              transition: 'border-color 0.2s',
            }}
          />
          <button
            onClick={handleConnect}
            style={{
              background: '#2E933C',
              border: 'none',
              borderRadius: '12px',
              padding: '11px 16px',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '13px',
              fontWeight: 600,
              transition: 'opacity 0.2s',
              flexShrink: 0,
            }}
          >
            <UserPlus size={15} /> Connect
          </button>
        </div>

        {connectResult && (
          <p style={{
            marginTop: '10px',
            fontSize: '12.5px',
            fontWeight: 500,
            color: connectResult.ok ? '#81C14B' : '#f87171',
          }}>
            {connectResult.message}
          </p>
        )}
      </div>

      {/* Incoming requests */}
      {incoming.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{
            color: '#fff',
            fontSize: '16px',
            fontWeight: 600,
            margin: '0 0 12px',
            letterSpacing: '0.01em',
          }}>
            Requests ({incoming.length})
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {incoming.map(req => (
              <div
                key={req.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: 'rgba(255,255,255,0.03)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: '16px',
                  padding: '14px 16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '11px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                  }}>
                    {req.fromUser.avatar}
                  </div>
                  <div>
                    <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px' }}>{req.fromUser.name}</div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>{req.fromUser.handle}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => dispatch({ type: 'ACCEPT_REQUEST', requestId: req.id })}
                    style={{
                      background: '#2E933C',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      color: '#fff',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'opacity 0.2s',
                    }}
                  >
                    <CheckCircle2 size={15} />
                  </button>
                  <button
                    onClick={() => dispatch({ type: 'DECLINE_REQUEST', requestId: req.id })}
                    style={{
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      color: 'rgba(255,255,255,0.5)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      transition: 'all 0.2s',
                    }}
                  >
                    <X size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Circle members */}
      <h2 style={{
        color: '#fff',
        fontSize: '16px',
        fontWeight: 600,
        margin: '0 0 12px',
        letterSpacing: '0.01em',
      }}>
        Your connections
      </h2>

      {circleMembers.length === 0 ? (
        <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '13px', fontStyle: 'italic' }}>
          No connections yet. Share your code to get started!
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {circleMembers.map(({ user, connectionId }) => (
            <div
              key={user.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '16px',
                padding: '14px 16px',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  flexShrink: 0,
                }}>
                  {user.avatar}
                </div>
                <div>
                  <div style={{ color: '#fff', fontWeight: 600, fontSize: '14px' }}>{user.name}</div>
                  <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>{user.handle}</div>
                  {user.bio && (
                    <div style={{ color: 'rgba(255,255,255,0.25)', fontSize: '11.5px', marginTop: '2px' }}>{user.bio}</div>
                  )}
                </div>
              </div>
              <button
                onClick={() => dispatch({ type: 'REMOVE_CONNECTION', connectionId })}
                title="Remove connection"
                style={{
                  background: 'rgba(248,113,113,0.08)',
                  border: '1px solid rgba(248,113,113,0.15)',
                  borderRadius: '10px',
                  padding: '8px',
                  color: 'rgba(248,113,113,0.7)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'flex',
                  alignItems: 'center',
                  flexShrink: 0,
                }}
              >
                <UserMinus size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Relay info */}
      <div style={{
        marginTop: '32px',
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '16px',
        padding: '16px 20px',
      }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12.5px', margin: 0, lineHeight: '1.7' }}>
          <strong style={{ color: '#81C14B' }}>How relay works:</strong> When you post to your Circle,
          your connections can pass it one additional hop — reaching their connections too. That's how
          good things travel through good people.
        </p>
      </div>
    </div>
  )
}
