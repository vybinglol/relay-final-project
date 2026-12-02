import { useState } from 'react'
import { useStore, useCurrentUser, useCircleIds } from '../data/store'
import { Copy, Check, UserPlus, UserMinus, X, CheckCircle2, Clock, XCircle } from 'lucide-react'

const serifFont = "'Playfair Display', Georgia, serif"
const font = "'Geist Variable', sans-serif"

export default function CirclePage() {
  const store = useStore()
  const { users, connections, connectionRequests, outgoingRequests, currentUserId } = store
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

  async function handleConnect() {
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

    try {
      const result = await store.sendRequest(code)
      if (result === 'accepted') {
        setConnectResult({ ok: true, message: `Connected with ${targetUser.name}! (they had already sent you a request)` })
      } else if (result === 'already_sent') {
        setConnectResult({ ok: false, message: `You already sent a request to ${targetUser.name}.` })
      } else {
        setConnectResult({ ok: true, message: `Request sent to ${targetUser.name}!` })
      }
      setCodeInput('')
      setTimeout(() => setConnectResult(null), 4000)
    } catch {
      setConnectResult({ ok: false, message: 'Something went wrong. Try again.' })
    }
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
        Circle
      </h1>
      <p style={{ color: 'rgba(196,206,171,0.35)', fontSize: '14px', margin: '0 0 28px', fontFamily: font }}>
        Your direct connections — {circleMembers.length} {circleMembers.length === 1 ? 'person' : 'people'}
      </p>

      {/* Your connection code */}
      <div style={{
        background: '#111111',
        border: '1px solid rgba(90,158,62,0.15)',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '16px',
      }}>
        <p style={{ color: 'rgba(196,206,171,0.4)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', margin: '0 0 12px', fontFamily: font }}>
          Your connection code
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <span style={{
            color: '#7bae4e',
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
              background: 'rgba(90,158,62,0.12)',
              border: '1px solid rgba(90,158,62,0.2)',
              borderRadius: '50px',
              padding: '7px 14px',
              color: '#7bae4e',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              fontFamily: font,
              letterSpacing: '0.03em',
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        <p style={{ color: 'rgba(196,206,171,0.3)', fontSize: '12.5px', margin: '12px 0 0', fontFamily: font }}>
          Share this code with someone to connect on Relay.
        </p>
      </div>

      {/* Enter someone's code */}
      <div style={{
        background: '#111111',
        border: '1px solid rgba(196,206,171,0.1)',
        borderRadius: '20px',
        padding: '24px',
        marginBottom: '32px',
      }}>
        <p style={{ color: 'rgba(196,206,171,0.4)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', margin: '0 0 14px', fontFamily: font }}>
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
              background: 'rgba(196,206,171,0.04)',
              border: '1px solid rgba(196,206,171,0.08)',
              borderRadius: '14px',
              padding: '12px 14px',
              color: '#e8eee0',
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
              background: '#3d7a2a',
              border: 'none',
              borderRadius: '14px',
              padding: '12px 16px',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12px',
              fontWeight: 600,
              transition: 'all 0.2s',
              flexShrink: 0,
              letterSpacing: '0.03em',
              fontFamily: font,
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
            color: connectResult.ok ? '#7bae4e' : '#e07070',
            fontFamily: font,
          }}>
            {connectResult.message}
          </p>
        )}
      </div>

      {/* Incoming requests */}
      {incoming.length > 0 && (
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{
            color: '#e8eee0',
            fontSize: '16px',
            fontWeight: 600,
            margin: '0 0 12px',
            letterSpacing: '0.01em',
            fontFamily: font,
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
                  background: '#111111',
                  border: '1px solid rgba(196,206,171,0.1)',
                  borderRadius: '18px',
                  padding: '14px 16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '11px',
                    background: 'rgba(196,206,171,0.08)',
                    border: '1px solid rgba(196,206,171,0.1)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                  }}>
                    {req.fromUser.avatar}
                  </div>
                  <div>
                    <div style={{ color: '#e8eee0', fontWeight: 600, fontSize: '14px', fontFamily: font }}>{req.fromUser.name}</div>
                    <div style={{ color: 'rgba(196,206,171,0.35)', fontSize: '12px', fontFamily: font }}>{req.fromUser.handle}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    onClick={() => store.acceptRequest(req.id)}
                    style={{
                      background: '#3d7a2a',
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
                    onClick={() => store.declineRequest(req.id)}
                    style={{
                      background: 'rgba(196,206,171,0.06)',
                      border: '1px solid rgba(196,206,171,0.08)',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      color: 'rgba(196,206,171,0.5)',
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

      {/* Outgoing requests */}
      {outgoingRequests.length > 0 && (() => {
        const outgoing = outgoingRequests
          .map(r => ({
            ...r,
            toUser: users.find(u => u.id === r.toUserId),
          }))
          .filter(r => r.toUser)
        return outgoing.length > 0 ? (
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{
              color: '#e8eee0',
              fontSize: '16px',
              fontWeight: 600,
              margin: '0 0 12px',
              letterSpacing: '0.01em',
              fontFamily: font,
            }}>
              Pending ({outgoing.length})
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {outgoing.map(req => (
                <div
                  key={req.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#111111',
                    border: '1px solid rgba(196,206,171,0.1)',
                    borderRadius: '18px',
                    padding: '14px 16px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '11px' }}>
                    <div style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '11px',
                      background: 'rgba(196,206,171,0.08)',
                      border: '1px solid rgba(196,206,171,0.1)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px',
                    }}>
                      {req.toUser.avatar}
                    </div>
                    <div>
                      <div style={{ color: '#e8eee0', fontWeight: 600, fontSize: '14px', fontFamily: font }}>{req.toUser.name}</div>
                      <div style={{ color: 'rgba(196,206,171,0.35)', fontSize: '12px', fontFamily: font, display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Clock size={11} /> Waiting for response
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => store.cancelRequest(req.id)}
                    title="Cancel request"
                    style={{
                      background: 'rgba(196,206,171,0.06)',
                      border: '1px solid rgba(196,206,171,0.08)',
                      borderRadius: '10px',
                      padding: '8px 12px',
                      color: 'rgba(196,206,171,0.5)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '12px',
                      fontWeight: 500,
                      fontFamily: font,
                      transition: 'all 0.2s',
                    }}
                  >
                    <XCircle size={14} /> Cancel
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null
      })()}

      {/* Circle members */}
      <h2 style={{
        color: '#e8eee0',
        fontSize: '16px',
        fontWeight: 600,
        margin: '0 0 12px',
        letterSpacing: '0.01em',
        fontFamily: font,
      }}>
        Your connections
      </h2>

      {circleMembers.length === 0 ? (
        <p style={{ color: 'rgba(196,206,171,0.25)', fontSize: '13px', fontStyle: 'italic', fontFamily: font }}>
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
                background: '#111111',
                border: '1px solid rgba(196,206,171,0.1)',
                borderRadius: '18px',
                padding: '14px 16px',
                transition: 'all 0.2s',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '12px',
                  background: 'rgba(196,206,171,0.06)',
                  border: '1px solid rgba(196,206,171,0.08)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  flexShrink: 0,
                }}>
                  {user.avatar}
                </div>
                <div>
                  <div style={{ color: '#e8eee0', fontWeight: 600, fontSize: '14px', fontFamily: font }}>{user.name}</div>
                  <div style={{ color: 'rgba(196,206,171,0.35)', fontSize: '12px', fontFamily: font }}>{user.handle}</div>
                  {user.bio && (
                    <div style={{ color: 'rgba(196,206,171,0.25)', fontSize: '11.5px', marginTop: '2px', fontFamily: font }}>{user.bio}</div>
                  )}
                </div>
              </div>
              <button
                onClick={() => store.removeConnection(connectionId)}
                title="Remove connection"
                style={{
                  background: 'rgba(224,112,112,0.08)',
                  border: '1px solid rgba(224,112,112,0.15)',
                  borderRadius: '10px',
                  padding: '8px',
                  color: 'rgba(224,112,112,0.7)',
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
        background: '#111111',
        border: '1px solid rgba(196,206,171,0.1)',
        borderRadius: '16px',
        padding: '16px 20px',
      }}>
        <p style={{ color: 'rgba(196,206,171,0.4)', fontSize: '12.5px', margin: 0, lineHeight: '1.7', fontFamily: font }}>
          <strong style={{ color: '#7bae4e' }}>How relay works:</strong> When you post to your Circle,
          your connections can pass it one additional hop — reaching their connections too. That's how
          good things travel through good people.
        </p>
      </div>
    </div>
  )
}
