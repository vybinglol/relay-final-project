import { Routes, Route, useNavigate, Navigate } from 'react-router-dom'
import './App.css'
import MeshLettering from './components/react-bits/mesh-lettering'
import AstralShell from './components/react-bits/astral-shell'
import { AuthProvider, useAuth } from './data/AuthContext'
import { StoreProvider } from './data/store'
import MainLayout from './layouts/MainLayout'
import FeedPage from './pages/FeedPage'
import GroupsPage from './pages/GroupsPage'
import CirclePage from './pages/CirclePage'
import ProfilePage from './pages/ProfilePage'
import PostPage from './pages/PostPage'
import AuthPage from './pages/AuthPage'

const font = "'Geist Variable', sans-serif"
const serifFont = "'Playfair Display', Georgia, serif"

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100svh', background: '#0d120e', color: '#c4ceab',
      fontFamily: font, fontSize: '14px',
    }}>
      Loading...
    </div>
  )
  if (!user) return <Navigate to="/auth" replace />
  return children
}

function LandingPage() {
  const navigate = useNavigate()

  return (
    <>
      {/* Hero — AstralShell + MeshLettering */}
      <AstralShell colors={['#5a9e3e', '#2a5c1e']} backgroundColor="#0d120e" style={{ height: '100svh', width: '100%' }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          gap: '20px',
          padding: '0 24px',
        }}>

          <p style={{
            color: 'rgba(196,206,171,0.5)',
            fontSize: '11px',
            letterSpacing: '0.35em',
            textTransform: 'uppercase',
            fontWeight: 500,
            margin: 0,
            fontFamily: font,
          }}>
            A new kind of network
          </p>

          <div style={{ width: '100%', maxWidth: '700px', height: '180px' }}>
            <MeshLettering
              text="Relay"
              colors={['#c4ceab', '#5a9e3e']}
              fontSize={120}
              interactive={true}
            />
          </div>

          <p style={{
            color: 'rgba(255,255,255,0.45)',
            fontSize: '20px',
            lineHeight: '1.8',
            maxWidth: '460px',
            textAlign: 'center',
            fontWeight: 400,
            margin: 0,
            fontFamily: serifFont,
            fontStyle: 'italic',
          }}>
            Good things travel through good people.
          </p>

          {/* Scroll indicator */}
          <div style={{
            position: 'absolute',
            bottom: '40px',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '8px',
          }}>
            <span style={{
              color: 'rgba(196,206,171,0.3)',
              fontSize: '10px',
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              fontFamily: font,
            }}>
              Scroll
            </span>
            <div style={{
              width: '1px',
              height: '32px',
              background: 'linear-gradient(to bottom, rgba(196,206,171,0.3), transparent)',
            }} />
          </div>
        </div>
      </AstralShell>

      {/* CTA section — editorial style */}
      <div style={{
        position: 'relative',
        minHeight: '100svh',
        width: '100%',
        background: '#141a13',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 24px',
      }}>
        {/* Subtle top border */}
        <div style={{
          position: 'absolute',
          top: 0,
          left: '10%',
          right: '10%',
          height: '1px',
          background: 'linear-gradient(to right, transparent, rgba(196,206,171,0.12), transparent)',
        }} />

        <p style={{
          color: 'rgba(196,206,171,0.4)',
          fontSize: '11px',
          letterSpacing: '0.35em',
          textTransform: 'uppercase',
          fontWeight: 500,
          marginBottom: '28px',
          fontFamily: font,
        }}>
          Get started
        </p>

        <h2 style={{
          color: '#c4ceab',
          fontSize: 'clamp(28px, 5vw, 52px)',
          fontWeight: 400,
          margin: '0 0 20px',
          textAlign: 'center',
          lineHeight: 1.15,
          fontFamily: serifFont,
          maxWidth: '580px',
        }}>
          Connect with the people who matter most
        </h2>

        <p style={{
          color: 'rgba(255,255,255,0.35)',
          fontSize: '15px',
          lineHeight: 1.8,
          maxWidth: '380px',
          textAlign: 'center',
          margin: '0 0 52px',
          fontFamily: font,
        }}>
          Circle-based networking — post to your connections, relay one hop further.
        </p>

        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={() => navigate('/auth')}
            style={{
              padding: '15px 40px',
              borderRadius: '50px',
              border: 'none',
              background: '#3d7a2a',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontFamily: font,
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#4a8c35'
              e.currentTarget.style.transform = 'translateY(-1px)'
              e.currentTarget.style.boxShadow = '0 8px 32px rgba(61,122,42,0.3)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = '#3d7a2a'
              e.currentTarget.style.transform = 'translateY(0)'
              e.currentTarget.style.boxShadow = 'none'
            }}
          >
            Log in
          </button>
          <button
            onClick={() => navigate('/auth?mode=signup')}
            style={{
              padding: '15px 40px',
              borderRadius: '50px',
              border: '1px solid rgba(196,206,171,0.2)',
              background: 'transparent',
              color: '#b8c9a0',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer',
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              fontFamily: font,
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = 'rgba(196,206,171,0.4)'
              e.currentTarget.style.background = 'rgba(196,206,171,0.06)'
              e.currentTarget.style.transform = 'translateY(-1px)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'rgba(196,206,171,0.2)'
              e.currentTarget.style.background = 'transparent'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            Sign up
          </button>
        </div>

        {/* Bottom decorative line */}
        <div style={{
          position: 'absolute',
          bottom: '48px',
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
        }}>
          <div style={{ width: '40px', height: '1px', background: 'rgba(196,206,171,0.15)' }} />
          <span style={{
            color: 'rgba(196,206,171,0.25)',
            fontSize: '10px',
            letterSpacing: '0.2em',
            fontFamily: font,
            textTransform: 'uppercase',
          }}>
            Relay
          </span>
          <div style={{ width: '40px', height: '1px', background: 'rgba(196,206,171,0.15)' }} />
        </div>
      </div>
    </>
  )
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
