// store.jsx — Global state for the Relay app using React Context + useReducer.
// Every page reads from this store so data stays consistent across tabs.
// Since there's no backend yet, all mutations happen in-memory and reset on refresh.

import { createContext, useContext, useReducer } from 'react'
import {
  CURRENT_USER_ID,
  users as seedUsers,
  posts as seedPosts,
  connections as seedConnections,
  connectionRequests as seedRequests,
  groups as seedGroups,
  blockedUsers as seedBlocked,
  generateCode,
} from './mockData'

const StoreContext = createContext(null)
const DispatchContext = createContext(null)

// ── Initial state built from seed data ─────────────────
const initialState = {
  currentUserId: CURRENT_USER_ID,
  users: seedUsers,
  posts: seedPosts,
  connections: seedConnections,
  connectionRequests: seedRequests,
  groups: seedGroups,
  blockedUsers: seedBlocked,
}

// ── Reducer — handles all state mutations ──────────────
function reducer(state, action) {
  switch (action.type) {

    // Add a new post to the top of the feed
    case 'ADD_POST':
      return { ...state, posts: [action.post, ...state.posts] }

    // Append a response (comment) to a post
    case 'ADD_RESPONSE':
      return {
        ...state,
        posts: state.posts.map(p =>
          p.id === action.postId
            ? { ...p, responses: [...p.responses, action.response] }
            : p
        ),
      }

    // Accept an incoming connection request: move it to connections and remove from requests
    case 'ACCEPT_REQUEST': {
      const req = state.connectionRequests.find(r => r.id === action.requestId)
      if (!req) return state
      return {
        ...state,
        connectionRequests: state.connectionRequests.filter(r => r.id !== action.requestId),
        connections: [
          ...state.connections,
          {
            id: `conn-${Date.now()}`,
            userId: req.toUserId,
            connectedUserId: req.fromUserId,
            status: 'accepted',
            createdAt: new Date().toISOString().slice(0, 10),
          },
        ],
      }
    }

    // Decline / ignore a connection request
    case 'DECLINE_REQUEST':
      return {
        ...state,
        connectionRequests: state.connectionRequests.filter(r => r.id !== action.requestId),
      }

    // Send a connection request to someone by their code
    case 'SEND_REQUEST': {
      const targetUser = state.users.find(u => u.connectionCode === action.code)
      if (!targetUser || targetUser.id === state.currentUserId) return state
      // Don't send if already connected or already pending
      const alreadyConnected = state.connections.some(
        c =>
          (c.userId === state.currentUserId && c.connectedUserId === targetUser.id) ||
          (c.userId === targetUser.id && c.connectedUserId === state.currentUserId)
      )
      const alreadyRequested = state.connectionRequests.some(
        r =>
          (r.fromUserId === state.currentUserId && r.toUserId === targetUser.id) ||
          (r.fromUserId === targetUser.id && r.toUserId === state.currentUserId)
      )
      if (alreadyConnected || alreadyRequested) return state
      // For the demo, auto-accept the request so it shows up immediately
      return {
        ...state,
        connections: [
          ...state.connections,
          {
            id: `conn-${Date.now()}`,
            userId: state.currentUserId,
            connectedUserId: targetUser.id,
            status: 'accepted',
            createdAt: new Date().toISOString().slice(0, 10),
          },
        ],
      }
    }

    // Remove a connection from your circle
    case 'REMOVE_CONNECTION':
      return {
        ...state,
        connections: state.connections.filter(c => c.id !== action.connectionId),
      }

    // Join a group
    case 'JOIN_GROUP':
      return {
        ...state,
        groups: state.groups.map(g =>
          g.id === action.groupId && !g.members.includes(state.currentUserId)
            ? { ...g, members: [...g.members, state.currentUserId] }
            : g
        ),
      }

    // Leave a group
    case 'LEAVE_GROUP':
      return {
        ...state,
        groups: state.groups.map(g =>
          g.id === action.groupId
            ? { ...g, members: g.members.filter(m => m !== state.currentUserId) }
            : g
        ),
      }

    // Block a user — also removes the connection if one exists
    case 'BLOCK_USER':
      return {
        ...state,
        blockedUsers: [...state.blockedUsers, action.userId],
        connections: state.connections.filter(
          c =>
            !(c.userId === state.currentUserId && c.connectedUserId === action.userId) &&
            !(c.userId === action.userId && c.connectedUserId === state.currentUserId)
        ),
      }

    // Unblock a user (does NOT restore the connection — README says so)
    case 'UNBLOCK_USER':
      return {
        ...state,
        blockedUsers: state.blockedUsers.filter(id => id !== action.userId),
      }

    default:
      return state
  }
}

// ── Provider wraps the whole app ───────────────────────
export function StoreProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  return (
    <StoreContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StoreContext.Provider>
  )
}

// ── Hooks for reading state and dispatching actions ────
export function useStore() {
  return useContext(StoreContext)
}

export function useDispatch() {
  return useContext(DispatchContext)
}

// ── Selector helpers ───────────────────────────────────

// Get a user object by ID
export function useUser(userId) {
  const { users } = useStore()
  return users.find(u => u.id === userId) ?? null
}

// Get the current (logged-in) user
export function useCurrentUser() {
  const { currentUserId, users } = useStore()
  return users.find(u => u.id === currentUserId)
}

// Get all user IDs directly connected to the current user
export function useCircleIds() {
  const { currentUserId, connections } = useStore()
  return connections
    .filter(c => c.status === 'accepted' && (c.userId === currentUserId || c.connectedUserId === currentUserId))
    .map(c => (c.userId === currentUserId ? c.connectedUserId : c.userId))
}
