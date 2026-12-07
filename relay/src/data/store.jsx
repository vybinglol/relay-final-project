import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './AuthContext'

const StoreContext = createContext(null)

export function StoreProvider({ children }) {
  const { user, profile } = useAuth()
  const userId = user?.id

  const [profiles, setProfiles] = useState([])
  const [posts, setPosts] = useState([])
  const [connections, setConnections] = useState([])
  const [connectionRequests, setConnectionRequests] = useState([])
  const [groups, setGroups] = useState([])
  const [groupMembers, setGroupMembers] = useState([])
  const [blockedUsers, setBlockedUsers] = useState([])
  const [loaded, setLoaded] = useState(false)

  const refresh = useCallback(async () => {
    if (!userId) return
    const [
      { data: profilesData },
      { data: postsData },
      { data: connectionsData },
      { data: requestsData },
      { data: groupsData },
      { data: membersData },
      { data: blockedData },
      { data: responsesData },
    ] = await Promise.all([
      supabase.from('profiles').select('*'),
      supabase.from('posts').select('*').order('created_at', { ascending: false }),
      supabase.from('connections').select('*'),
      supabase.from('connection_requests').select('*'),
      supabase.from('groups').select('*'),
      supabase.from('group_members').select('*'),
      supabase.from('blocked_users').select('*').eq('user_id', userId),
      supabase.from('post_responses').select('*').order('created_at', { ascending: true }),
    ])

    const allPosts = postsData ?? []
    const allResponses = responsesData ?? []
    const postsWithResponses = allPosts.map(p => {
      let responses = allResponses.filter(r => r.post_id === p.id)

      if (p.relayed_by) {
        const original = allPosts.find(op =>
          op.author_id === p.author_id && !op.relayed_by && op.title === p.title
        )
        if (original) {
          const ids = new Set(responses.map(r => r.id))
          for (const r of allResponses.filter(r => r.post_id === original.id)) {
            if (!ids.has(r.id)) responses.push(r)
          }
        }
      }

      return { ...p, responses }
    })

    setProfiles(profilesData ?? [])
    setPosts(postsWithResponses)
    setConnections(connectionsData ?? [])
    setConnectionRequests(requestsData ?? [])
    setGroups(groupsData ?? [])
    setGroupMembers(membersData ?? [])
    setBlockedUsers((blockedData ?? []).map(b => b.blocked_user_id))
    setLoaded(true)
  }, [userId])

  useEffect(() => {
    if (userId) refresh()
  }, [userId, refresh])

  // ── Derived data helpers ──────────────────────────────────
  const users = profiles.map(p => ({
    id: p.id,
    name: p.name,
    handle: p.handle,
    avatar: p.avatar,
    bio: p.bio,
    connectionCode: p.connection_code,
  }))

  const myConnections = connections
    .filter(c => c.status === 'accepted' && (c.user_id === userId || c.connected_user_id === userId))

  const circleIds = myConnections.map(c =>
    c.user_id === userId ? c.connected_user_id : c.user_id
  )

  const myBlockedIds = blockedUsers

  const groupsWithMembers = groups.map(g => ({
    id: g.id,
    name: g.name,
    description: g.description,
    emoji: g.emoji,
    createdAt: g.created_at,
    members: groupMembers.filter(m => m.group_id === g.id).map(m => m.user_id),
  }))

  const postsNormalized = posts.map(p => ({
    id: p.id,
    authorId: p.author_id,
    kind: p.kind,
    title: p.title,
    body: p.body,
    createdAt: p.created_at,
    target: p.target,
    relayedBy: p.relayed_by,
    eventDate: p.event_date,
    eventLocation: p.event_location,
    responses: (p.responses ?? []).map(r => ({
      userId: r.user_id,
      message: r.message,
      createdAt: r.created_at,
    })),
  }))

  const incomingRequests = connectionRequests
    .filter(r => r.to_user_id === userId)
    .map(r => ({
      id: r.id,
      fromUserId: r.from_user_id,
      toUserId: r.to_user_id,
      createdAt: r.created_at,
    }))

  const outgoingRequests = connectionRequests
    .filter(r => r.from_user_id === userId)
    .map(r => ({
      id: r.id,
      fromUserId: r.from_user_id,
      toUserId: r.to_user_id,
      createdAt: r.created_at,
    }))

  // ── Actions (write to Supabase, then refresh) ─────────────
  async function addPost(post) {
    await supabase.from('posts').insert({
      author_id: userId,
      kind: post.kind,
      title: post.title,
      body: post.body,
      target: post.target,
      relayed_by: post.relayedBy || null,
      event_date: post.eventDate || null,
      event_location: post.eventLocation || null,
    })
    await refresh()
  }

  async function relayPost(post) {
    const { data: existing } = await supabase
      .from('posts')
      .select('id')
      .eq('author_id', post.authorId)
      .eq('relayed_by', userId)
      .eq('title', post.title)
      .limit(1)
    if (existing && existing.length > 0) return

    const { error } = await supabase.from('posts').insert({
      author_id: post.authorId,
      kind: post.kind,
      title: post.title,
      body: post.body,
      target: 'circle',
      relayed_by: userId,
      event_date: post.eventDate || null,
      event_location: post.eventLocation || null,
    })
    if (error) throw error
    await refresh()
  }

  async function addResponse(postId, message) {
    const post = posts.find(p => p.id === postId)
    let targetPostId = postId

    if (post && post.relayed_by) {
      const { data: original } = await supabase
        .from('posts')
        .select('id')
        .eq('author_id', post.author_id)
        .is('relayed_by', null)
        .eq('title', post.title)
        .limit(1)
      if (original && original.length > 0) {
        targetPostId = original[0].id
      }
    }

    await supabase.from('post_responses').insert({
      post_id: targetPostId,
      user_id: userId,
      message,
    })
    await refresh()
  }

  async function acceptRequest(requestId) {
    const req = connectionRequests.find(r => r.id === requestId)
    if (!req) return
    await supabase.from('connections').insert({
      user_id: req.to_user_id,
      connected_user_id: req.from_user_id,
    })
    await supabase.from('connection_requests').delete().eq('id', requestId)
    await refresh()
  }

  async function declineRequest(requestId) {
    await supabase.from('connection_requests').delete().eq('id', requestId)
    await refresh()
  }

  async function sendRequestToUser(targetUserId) {
    if (targetUserId === userId) return
    if (circleIds.includes(targetUserId)) return 'already_connected'

    const existingRequest = connectionRequests.find(
      r =>
        (r.from_user_id === userId && r.to_user_id === targetUserId) ||
        (r.from_user_id === targetUserId && r.to_user_id === userId)
    )

    if (existingRequest && existingRequest.from_user_id === targetUserId) {
      await acceptRequest(existingRequest.id)
      return 'accepted'
    }

    if (existingRequest) return 'already_sent'

    const { error } = await supabase.from('connection_requests').insert({
      from_user_id: userId,
      to_user_id: targetUserId,
    })
    if (error) throw error
    await refresh()
    return 'sent'
  }

  async function sendRequest(code) {
    const targetProfile = profiles.find(p => p.connection_code === code)
    if (!targetProfile) return
    return sendRequestToUser(targetProfile.id)
  }

  async function cancelRequest(requestId) {
    await supabase.from('connection_requests').delete().eq('id', requestId)
    await refresh()
  }

  async function removeConnection(connectionId) {
    await supabase.from('connections').delete().eq('id', connectionId)
    await refresh()
  }

  async function joinGroup(groupId) {
    await supabase.from('group_members').insert({
      group_id: groupId,
      user_id: userId,
    })
    await refresh()
  }

  async function leaveGroup(groupId) {
    await supabase.from('group_members')
      .delete()
      .eq('group_id', groupId)
      .eq('user_id', userId)
    await refresh()
  }

  async function blockUser(targetUserId) {
    await supabase.from('blocked_users').insert({
      user_id: userId,
      blocked_user_id: targetUserId,
    })
    // Also remove connection if exists
    await supabase.from('connections')
      .delete()
      .or(`and(user_id.eq.${userId},connected_user_id.eq.${targetUserId}),and(user_id.eq.${targetUserId},connected_user_id.eq.${userId})`)
    await refresh()
  }

  async function unblockUser(targetUserId) {
    await supabase.from('blocked_users')
      .delete()
      .eq('user_id', userId)
      .eq('blocked_user_id', targetUserId)
    await refresh()
  }

  const store = {
    currentUserId: userId,
    users,
    posts: postsNormalized,
    connections: myConnections.map(c => ({
      id: c.id,
      userId: c.user_id,
      connectedUserId: c.connected_user_id,
      status: c.status,
      createdAt: c.created_at,
    })),
    connectionRequests: incomingRequests,
    outgoingRequests,
    groups: groupsWithMembers,
    blockedUsers: myBlockedIds,
    circleIds,
    loaded,

    // Actions
    addPost,
    relayPost,
    addResponse,
    acceptRequest,
    declineRequest,
    sendRequest,
    sendRequestToUser,
    cancelRequest,
    removeConnection,
    joinGroup,
    leaveGroup,
    blockUser,
    unblockUser,
    refresh,
  }

  return (
    <StoreContext.Provider value={store}>
      {children}
    </StoreContext.Provider>
  )
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}

export function useUser(userId) {
  const { users } = useStore()
  return users.find(u => u.id === userId) ?? null
}

export function useCurrentUser() {
  const { currentUserId, users } = useStore()
  return users.find(u => u.id === currentUserId) ?? null
}

export function useCircleIds() {
  const { circleIds } = useStore()
  return circleIds
}
