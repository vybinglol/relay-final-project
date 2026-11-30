import { useState } from 'react'
import { useStore, useDispatch } from '../data/store'
import { Users, LogIn, LogOut, MessageSquare } from 'lucide-react'

const serifFont = "'Playfair Display', Georgia, serif"
const font = "'Geist Variable', sans-serif"

export default function GroupsPage() {
  const { groups, users, currentUserId, posts } = useStore()
  const dispatch = useDispatch()
  const [tab, setTab] = useState('mine')

  const myGroups = groups.filter(g => g.members.includes(currentUserId))
  const otherGroups = groups.filter(g => !g.members.includes(currentUserId))

  const displayedGroups = tab === 'mine' ? myGroups : otherGroups

  return (
    <div style={{ padding: '36px 24px 48px', maxWidth: '560px', margin: '0 auto' }}>
      <h1 style={{
        color: '#c4ceab',
        fontSize: '32px',
        fontWeight: 400,
        margin: '0 0 6px',
        fontFamily: serifFont,
      }}>
        Groups
      </h1>
      <p style={{ color: 'rgba(196,206,171,0.35)', fontSize: '14px', margin: '0 0 28px', fontFamily: font }}>
        Shared spaces for your communities
      </p>

      {/* Tab switcher */}
      <div style={{
        display: 'flex',
        gap: '4px',
        background: '#111111',
        border: '1px solid rgba(196,206,171,0.1)',
        borderRadius: '50px',
        padding: '4px',
        marginBottom: '28px',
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
              borderRadius: '50px',
              border: 'none',
              fontSize: '12px',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              background: tab === t.key ? '#3d7a2a' : 'transparent',
              color: tab === t.key ? '#fff' : 'rgba(196,206,171,0.4)',
              letterSpacing: '0.03em',
              fontFamily: font,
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
          color: 'rgba(196,206,171,0.25)',
          fontSize: '14px',
          fontFamily: font,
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
                  background: '#111111',
                  border: '1px solid rgba(196,206,171,0.1)',
                  borderRadius: '20px',
                  padding: '22px 24px',
                  transition: 'all 0.25s',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '14px' }}>
                  <div style={{
                    fontSize: '28px',
                    background: 'rgba(196,206,171,0.06)',
                    border: '1px solid rgba(196,206,171,0.1)',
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
                    <h3 style={{ color: '#e8eee0', fontSize: '15px', fontWeight: 600, margin: '0 0 4px', fontFamily: font }}>
                      {group.name}
                    </h3>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      fontSize: '12px',
                      color: 'rgba(196,206,171,0.35)',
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

                <p style={{
                  color: 'rgba(196,206,171,0.45)',
                  fontSize: '13px',
                  lineHeight: '1.6',
                  margin: '0 0 14px',
                  fontFamily: font,
                }}>
                  {group.description}
                </p>

                <div style={{ display: 'flex', alignItems: 'center', gap: '2px', marginBottom: '16px' }}>
                  {memberAvatars.map(u => (
                    <div key={u.id} title={u.name} style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '8px',
                      background: 'rgba(196,206,171,0.05)',
                      border: '1px solid rgba(196,206,171,0.08)',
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
                      color: 'rgba(196,206,171,0.3)',
                      marginLeft: '6px',
                    }}>
                      +{group.members.length - 4} more
                    </span>
                  )}
                </div>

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
                    padding: '11px',
                    borderRadius: '50px',
                    border: isMember
                      ? '1px solid rgba(196,206,171,0.08)'
                      : '1px solid rgba(90,158,62,0.25)',
                    background: isMember
                      ? 'rgba(196,206,171,0.03)'
                      : 'rgba(61,122,42,0.1)',
                    color: isMember ? 'rgba(196,206,171,0.4)' : '#7bae4e',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    letterSpacing: '0.05em',
                    textTransform: 'uppercase',
                    fontFamily: font,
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

      <div style={{
        marginTop: '32px',
        background: '#111111',
        border: '1px solid rgba(196,206,171,0.1)',
        borderRadius: '16px',
        padding: '16px 20px',
      }}>
        <p style={{ color: 'rgba(196,206,171,0.4)', fontSize: '12.5px', margin: 0, lineHeight: '1.7', fontFamily: font }}>
          <strong style={{ color: '#c48a2a' }}>Note:</strong> Posts made to a group stay in that group.
          They don't relay beyond the group's members.
        </p>
      </div>
    </div>
  )
}
