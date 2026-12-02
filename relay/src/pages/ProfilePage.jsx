import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore, useCurrentUser, useCircleIds } from '../data/store'
import { useAuth } from '../data/AuthContext'
import {
  User, Shield, ShieldOff, LogOut, ChevronRight,
  Users, Repeat2, Layers,
} from 'lucide-react'

const serifFont = "'Playfair Display', Georgia, serif"
const font = "'Geist Variable', sans-serif"

export default function ProfilePage() {
  const store = useStore()
  const { groups, blockedUsers, users, currentUserId } = store
  const currentUser = useCurrentUser()
  const circleIds = useCircleIds()
  const navigate = useNavigate()
  const { signOut } = useAuth()

  const [section, setSection] = useState('profile')

  const myGroups = groups.filter(g => g.members.includes(currentUserId))

  async function handleLogout() {
    await signOut()
    navigate('/')
  }

  if (section === 'profile') {
    return (
      <div style={{ padding: '36px 24px 48px', maxWidth: '560px', margin: '0 auto' }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '40px 24px 32px',
          marginBottom: '20px',
        }}>
          <div style={{
            width: '72px',
            height: '72px',
            borderRadius: '22px',
            background: 'rgba(196,206,171,0.05)',
            border: '1px solid rgba(196,206,171,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '38px',
            marginBottom: '16px',
          }}>
            {currentUser?.avatar}
          </div>
          <h1 style={{
            color: '#c4ceab',
            fontSize: '26px',
            fontWeight: 400,
            margin: '0 0 4px',
            fontFamily: serifFont,
          }}>
            {currentUser?.name}
          </h1>
          <p style={{ color: '#7bae4e', fontSize: '14px', margin: '0 0 8px', fontWeight: 500, fontFamily: font }}>
            {currentUser?.handle}
          </p>
          <p style={{ color: 'rgba(196,206,171,0.4)', fontSize: '13px', margin: 0, textAlign: 'center', fontFamily: font }}>
            {currentUser?.bio || 'No bio yet.'}
          </p>
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
          gap: '8px',
          marginBottom: '28px',
        }}>
          {[
            { icon: Users, label: 'Circle', value: circleIds.length, color: '#7bae4e' },
            { icon: Layers, label: 'Groups', value: myGroups.length, color: '#c48a2a' },
            { icon: Repeat2, label: 'Relay hops', value: '1', color: '#8b5ec4' },
          ].map((stat, i) => {
            const Icon = stat.icon
            return (
              <div key={i} style={{
                background: '#111111',
                border: '1px solid rgba(196,206,171,0.1)',
                borderRadius: '18px',
                padding: '18px 12px',
                textAlign: 'center',
              }}>
                <Icon size={18} style={{ color: stat.color, marginBottom: '10px' }} />
                <div style={{ color: '#e8eee0', fontSize: '22px', fontWeight: 700, fontFamily: font }}>{stat.value}</div>
                <div style={{ color: 'rgba(196,206,171,0.3)', fontSize: '11px', fontWeight: 500, letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: font }}>{stat.label}</div>
              </div>
            )
          })}
        </div>

        {/* Menu */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <MenuItem
            icon={Shield}
            label="Account & safety"
            sublabel="Blocked accounts"
            onClick={() => setSection('safety')}
          />
          <MenuItem
            icon={User}
            label="Your connection code"
            sublabel={currentUser?.connectionCode}
            onClick={() => navigate('/circle')}
          />
          <MenuItem
            icon={LogOut}
            label="Log out"
            sublabel="Sign out of your account"
            onClick={handleLogout}
            danger
          />
        </div>
      </div>
    )
  }

  return (
    <div style={{ padding: '36px 24px 48px', maxWidth: '560px', margin: '0 auto' }}>
      <button
        onClick={() => setSection('profile')}
        style={{
          background: 'none',
          border: 'none',
          color: '#7bae4e',
          fontSize: '13px',
          fontWeight: 500,
          cursor: 'pointer',
          padding: 0,
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontFamily: font,
        }}
      >
        ← Back to profile
      </button>

      <h1 style={{
        color: '#c4ceab',
        fontSize: '26px',
        fontWeight: 400,
        margin: '0 0 6px',
        fontFamily: serifFont,
      }}>
        Account & Safety
      </h1>
      <p style={{ color: 'rgba(196,206,171,0.35)', fontSize: '13px', margin: '0 0 28px', fontFamily: font }}>
        Manage blocked accounts
      </p>

      <h2 style={{ color: '#e8eee0', fontSize: '15px', fontWeight: 600, margin: '0 0 12px', letterSpacing: '0.01em', fontFamily: font }}>
        Blocked accounts ({blockedUsers.length})
      </h2>

      {blockedUsers.length === 0 ? (
        <div style={{
          background: '#111111',
          border: '1px solid rgba(196,206,171,0.1)',
          borderRadius: '18px',
          padding: '36px 20px',
          textAlign: 'center',
        }}>
          <ShieldOff size={28} style={{ color: 'rgba(196,206,171,0.12)', marginBottom: '10px' }} />
          <p style={{ color: 'rgba(196,206,171,0.25)', fontSize: '13px', margin: 0, fontFamily: font }}>
            No blocked accounts. Use the menu on any post to block someone.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {blockedUsers.map(userId => {
            const user = users.find(u => u.id === userId)
            if (!user) return null
            return (
              <div
                key={userId}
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
                    background: 'rgba(196,206,171,0.06)',
                    border: '1px solid rgba(196,206,171,0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '18px',
                  }}>
                    {user.avatar}
                  </div>
                  <div>
                    <div style={{ color: '#e8eee0', fontWeight: 600, fontSize: '13px', fontFamily: font }}>{user.name}</div>
                    <div style={{ color: 'rgba(196,206,171,0.35)', fontSize: '12px', fontFamily: font }}>{user.handle}</div>
                  </div>
                </div>
                <button
                  onClick={() => store.unblockUser(userId)}
                  style={{
                    background: 'rgba(90,158,62,0.08)',
                    border: '1px solid rgba(90,158,62,0.15)',
                    borderRadius: '50px',
                    padding: '7px 14px',
                    color: '#7bae4e',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    fontFamily: font,
                  }}
                >
                  Unblock
                </button>
              </div>
            )
          })}
        </div>
      )}

      <div style={{
        marginTop: '24px',
        background: 'rgba(196,138,42,0.06)',
        border: '1px solid rgba(196,138,42,0.15)',
        borderRadius: '14px',
        padding: '14px 16px',
      }}>
        <p style={{ color: '#d4a94a', fontSize: '12.5px', margin: 0, lineHeight: '1.6', fontFamily: font }}>
          <strong>Note:</strong> Unblocking does not restore a removed connection.
          You'll need to send a new connection request to reconnect.
        </p>
      </div>
    </div>
  )
}

function MenuItem({ icon: Icon, label, sublabel, onClick, danger = false }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        padding: '16px 18px',
        background: '#111111',
        border: '1px solid rgba(196,206,171,0.1)',
        borderRadius: '18px',
        cursor: 'pointer',
        transition: 'all 0.2s',
        fontFamily: "'Geist Variable', sans-serif",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = '#1a1a1a'
        e.currentTarget.style.borderColor = 'rgba(196,206,171,0.15)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = '#111111'
        e.currentTarget.style.borderColor = 'rgba(196,206,171,0.1)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <Icon size={18} style={{ color: danger ? '#e07070' : '#7bae4e', flexShrink: 0 }} />
        <div style={{ textAlign: 'left' }}>
          <div style={{ color: danger ? '#e07070' : '#e8eee0', fontSize: '14px', fontWeight: 600 }}>
            {label}
          </div>
          {sublabel && (
            <div style={{ color: 'rgba(196,206,171,0.3)', fontSize: '12px', marginTop: '1px' }}>{sublabel}</div>
          )}
        </div>
      </div>
      <ChevronRight size={16} style={{ color: 'rgba(196,206,171,0.15)' }} />
    </button>
  )
}
