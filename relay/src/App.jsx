import { Routes, Route, Navigate } from 'react-router-dom'
import './App.css'
import { AuthProvider, useAuth } from './data/AuthContext'
import { StoreProvider } from './data/store'
import MainLayout from './layouts/MainLayout'
import FeedPage from './pages/FeedPage'
import GroupsPage from './pages/GroupsPage'
import CirclePage from './pages/CirclePage'
import ProfilePage from './pages/ProfilePage'
import PostPage from './pages/PostPage'
import AuthPage from './pages/AuthPage'
import LandingPage from './pages/LandingPage'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100svh', background: '#0d120e', color: '#c4ceab',
      fontFamily: "'Geist Variable', sans-serif", fontSize: '14px',
    }}>
      Loading...
    </div>
  )
  if (!user) return <Navigate to="/auth" replace />
  return children
}

function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }>
            <Route path="/feed"    element={<FeedPage />} />
            <Route path="/groups"  element={<GroupsPage />} />
            <Route path="/circle"  element={<CirclePage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/post"    element={<PostPage />} />
          </Route>
        </Routes>
      </StoreProvider>
    </AuthProvider>
  )
}

export default App
