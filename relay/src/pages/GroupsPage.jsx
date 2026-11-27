// GroupsPage.jsx — Browse and manage groups.
// Groups are shared spaces where members post. Unlike Circle posts, group posts do NOT relay.

import { useState } from 'react'
import { useStore, useDispatch } from '../data/store'
import { Users, LogIn, LogOut, MessageSquare } from 'lucide-react'

export default function GroupsPage() {
  const { groups, users, currentUserId, posts } = useStore()
  const dispatch = useDispatch()
  const [tab, setTab] = useState('mine')

  const myGroups = groups.filter(g => g.members.includes(currentUserId))
  const otherGroups = groups.filter(g => !g.members.includes(currentUserId))

  const displayedGroups = tab === 'mine' ? myGroups : otherGroups

  return (
    <div style={{ padding: '32px 24px 48px', maxWidth: '560px', margin: '0 auto' }}>
      <h1 style={{
        color: '#fff',
        fontSize: '28px',
        fontWeight: 700,
        margin: '0 0 4px',
        fontFamily: "'Common Place Demo', system-ui, sans-serif",
      }}>
        Groups
      </h1>
      <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: '14px', margin: '0 0 24px' }}>
        Shared spaces for your communities
      </p>

      {/* Tab switcher */}
      <div style={{
        display: 'flex',
        gap: '4px',
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.06)',
        borderRadius: '14px',
        padding: '4px',
        marginBottom: '24px',
      }}>
        {[
          { key: 'mine', label: `My Groups (${myGroups.length})` },
          { key: 'discover', label: `Discover (${otherGroups.length})` },
        ].map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '10px',
              border: 'none',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              background: tab === t.key ? '#2E933C' : 'transparent',
              color: tab === t.key ? '#fff' : 'rgba(255,255,255,0.4)',
              letterSpacing: '0.01em',
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Group cards */}
      {displayedGroups.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '64px 24px',
          color: 'rgba(255,255,255,0.25)',
          fontSize: '14px',
        }}>
          {tab === 'mine'
            ? "You haven't joined any groups yet. Check out the Discover tab!"
            : "No more groups to discover right now."
          }
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {displayedGroups.map(group => {
            const isMember = group.members.includes(currentUserId)
            const postCount = posts.filter(p => p.target === group.id).length
            const memberAvatars = group.members
              .slice(0, 4)
              .map(id => users.find(u => u.id === id))
              .filter(Boolean)

            return (
              <div
                key={group.id}
                style={{
                  background: 'rgba(255,255,255,0.03)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: '18px',
                  padding: '20px 22px',
                  transition: 'all 0.25s',
                }}
              >
                {/* Group header */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '12px' }}>
                  <div style={{
                    fontSize: '28px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '14px',
                    width: '50px',
                    height: '50px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    {group.emoji}
                  </div>
                  <div>
                    <h3 style={{ color: '#fff', fontSize: '15px', fontWeight: 600, margin: '0 0 4px' }}>
                      {group.name}
                    </h3>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      fontSize: '12px',
                      color: 'rgba(255,255,255,0.35)',
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Users size={12} /> {group.members.length}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <MessageSquare size={12} /> {postCount} posts
                      </span>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <p style={{
                  color: 'rgba(255,255,255,0.45)',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  margin: '0 0 14px',
                }}>
                  {group.description}
                </p>

                {/* Member avatars */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '2px', marginBottom: '16px' }}>
                  {memberAvatars.map(u => (
                    <div key={u.id} title={u.name} style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '14px',
                    }}>
                      {u.avatar}
                    </div>
                  ))}
                  {group.members.length > 4 && (
                    <span style={{
                      fontSize: '11px',
                      color: 'rgba(255,255,255,0.3)',
                      marginLeft: '6px',
                    }}>
                      +{group.members.length - 4} more
                    </span>
                  )}
                </div>

                {/* Join / Leave */}
                <button
                  onClick={() =>
                    dispatch({
                      type: isMember ? 'LEAVE_GROUP' : 'JOIN_GROUP',
                      groupId: group.id,
                    })
                  }
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    width: '100%',
                    padding: '10px',
                    borderRadius: '12px',
                    border: isMember
                      ? '1px solid rgba(255,255,255,0.08)'
                      : '1px solid rgba(129,193,75,0.25)',
                    background: isMember
                      ? 'rgba(255,255,255,0.03)'
                      : 'rgba(129,193,75,0.08)',
                    color: isMember ? 'rgba(255,255,255,0.4)' : '#81C14B',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  {isMember ? <LogOut size={14} /> : <LogIn size={14} />}
                  {isMember ? 'Leave group' : 'Join group'}
                </button>
              </div>
            )
          })}
        </div>
      )}

      {/* No-relay info */}
      <div style={{
        marginTop: '32px',
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: '16px',
        padding: '16px 20px',
      }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '12.5px', margin: 0, lineHeight: '1.7' }}>
          <strong style={{ color: '#d97706' }}>Note:</strong> Posts made to a group stay in that group.
          They don't relay beyond the group's members.
        </p>
      </div>
    </div>
  )
}
