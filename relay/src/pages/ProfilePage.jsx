// ProfilePage.jsx — The current user's profile and account settings.
// Shows profile info, account & safety options (blocked accounts),
// and a summary of your reach (circle size, groups, relay hops).

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore, useDispatch, useCurrentUser, useCircleIds } from '../data/store'
import {
  User, Shield, ShieldOff, LogOut, ChevronRight,
  Users, Repeat2, Layers,
} from 'lucide-react'

export default function ProfilePage() {
  const { groups, blockedUsers, users, currentUserId } = useStore()
  const dispatch = useDispatch()
  const currentUser = useCurrentUser()
  const circleIds = useCircleIds()
  const navigate = useNavigate()

  const [section, setSection] = useState('profile')

  const myGroups = groups.filter(g => g.members.includes(currentUserId))

  // ── Profile view ──────────────────────────────────────
  if (section === 'profile') {
    return (
      <div style={{ padding: '32px 24px 48px', maxWidth: '560px', margin: '0 auto' }}>
        {/* Profile card */}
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
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '38px',
            marginBottom: '16px',
          }}>
            {currentUser?.avatar}
          </div>
          <h1 style={{
            color: '#fff',
            fontSize: '24px',
            fontWeight: 700,
            margin: '0 0 4px',
            fontFamily: "'Common Place Demo', system-ui, sans-serif",
          }}>
            {currentUser?.name}
          </h1>
          <p style={{ color: '#81C14B', fontSize: '14px', margin: '0 0 8px', fontWeight: 500 }}>
            {currentUser?.handle}
          </p>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: 0, textAlign: 'center' }}>
            {currentUser?.bio}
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
            { icon: Users, label: 'Circle', value: circleIds.length, color: '#81C14B' },
            { icon: Layers, label: 'Groups', value: myGroups.length, color: '#d97706' },
            { icon: Repeat2, label: 'Relay hops', value: '1', color: '#9333ea' },
          ].map((stat, i) => {
            const Icon = stat.icon
            return (
              <div key={i} style={{
                background: 'rgba(255,255,255,0.03)',
                backdropFilter: 'blur(16px)',
                WebkitBackdropFilter: 'blur(16px)',
                border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: '16px',
                padding: '18px 12px',
                textAlign: 'center',
              }}>
                <Icon size={18} style={{ color: stat.color, marginBottom: '10px' }} />
                <div style={{ color: '#fff', fontSize: '22px', fontWeight: 700 }}>{stat.value}</div>
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '11px', fontWeight: 500, letterSpacing: '0.03em' }}>{stat.label}</div>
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
            sublabel="Return to landing page"
            onClick={() => navigate('/')}
            danger
          />
        </div>
      </div>
    )
  }

  // ── Safety / Blocked view ─────────────────────────────
  return (
    <div style={{ padding: '32px 24px 48px', maxWidth: '560px', margin: '0 auto' }}>
      <button
        onClick={() => setSection('profile')}
        style={{
          background: 'none',
          border: 'none',
          color: '#81C14B',
          fontSize: '13px',
          fontWeight: 500,
          cursor: 'pointer',
          padding: 0,
          marginBottom: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
        }}
      >
        ← Back to profile
      </button>

      <h1 style={{
        color: '#fff',
        fontSize: '24px',
        fontWeight: 700,
        margin: '0 0 4px',
        fontFamily: "'Common Place Demo', system-ui, sans-serif",
      }}>
        Account & Safety
      </h1>
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '13px', margin: '0 0 28px' }}>
        Manage blocked accounts
      </p>

      <h2 style={{ color: '#fff', fontSize: '15px', fontWeight: 600, margin: '0 0 12px', letterSpacing: '0.01em' }}>
        Blocked accounts ({blockedUsers.length})
      </h2>

      {blockedUsers.length === 0 ? (
        <div style={{
          background: 'rgba(255,255,255,0.03)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.07)',
          borderRadius: '16px',
          padding: '36px 20px',
          textAlign: 'center',
        }}>
          <ShieldOff size={28} style={{ color: 'rgba(255,255,255,0.12)', marginBottom: '10px' }} />
          <p style={{ color: 'rgba(255,255,255,0.25)', fontSize: '13px', margin: 0 }}>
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
                    {user.avatar}
                  </div>
                  <div>
                    <div style={{ color: '#fff', fontWeight: 600, fontSize: '13px' }}>{user.name}</div>
                    <div style={{ color: 'rgba(255,255,255,0.35)', fontSize: '12px' }}>{user.handle}</div>
                  </div>
                </div>
                <button
                  onClick={() => dispatch({ type: 'UNBLOCK_USER', userId })}
                  style={{
                    background: 'rgba(129,193,75,0.08)',
                    border: '1px solid rgba(129,193,75,0.15)',
                    borderRadius: '10px',
                    padding: '7px 14px',
                    color: '#81C14B',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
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
        background: 'rgba(217,119,6,0.06)',
        border: '1px solid rgba(217,119,6,0.15)',
        borderRadius: '14px',
        padding: '14px 16px',
      }}>
        <p style={{ color: '#fbbf24', fontSize: '12.5px', margin: 0, lineHeight: '1.6' }}>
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
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '16px',
        cursor: 'pointer',
        transition: 'all 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        <Icon size={18} style={{ color: danger ? '#f87171' : '#81C14B', flexShrink: 0 }} />
        <div style={{ textAlign: 'left' }}>
          <div style={{ color: danger ? '#f87171' : '#fff', fontSize: '14px', fontWeight: 600 }}>
            {label}
          </div>
          {sublabel && (
            <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '12px', marginTop: '1px' }}>{sublabel}</div>
          )}
        </div>
      </div>
      <ChevronRight size={16} style={{ color: 'rgba(255,255,255,0.15)' }} />
    </button>
  )
}
