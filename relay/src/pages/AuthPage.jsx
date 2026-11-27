// AuthPage.jsx — Login / Sign-up screen inspired by ReactBits Auth 2 block.
// Split layout: left panel shows Relay branding over a DarkVeil background,
// right panel has the auth form that toggles between sign-in and sign-up modes.
// No real auth yet — submitting just navigates to the feed.

import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { DarkVeil } from '../components/DarkVeil'
import { Eye, EyeOff, ArrowLeft } from 'lucide-react'

export default function AuthPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const [isSignUp, setIsSignUp] = useState(searchParams.get('mode') === 'signup')
  const [showPassword, setShowPassword] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  function handleSubmit(e) {
    e.preventDefault()
    navigate('/feed')
  }

  return (
    <div style={{
      display: 'flex',
      minHeight: '100svh',
      background: '#000',
    }}>

      {/* ── Left panel: branding + DarkVeil ── */}
      <div
        className="hidden md:flex"
        style={{
          position: 'relative',
          width: '50%',
          flexDirection: 'column',
          justifyContent: 'space-between',
          overflow: 'hidden',
        }}
      >
        <div style={{ position: 'absolute', inset: 0 }}>
          <DarkVeil
            color="#2E933C"
            speed={1.2}
            brightness={0.7}
            glow={0.6}
            grain={0.04}
            quality={0.5}
            mouseInteraction={false}
          />
        </div>

        <div style={{ position: 'relative', zIndex: 1, padding: '40px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              background: '#2E933C',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '20px',
              fontWeight: 700,
              color: '#fff',
              fontFamily: "'Common Place Demo', system-ui, sans-serif",
            }}>
              R
            </div>
            <span style={{
              color: '#fff',
              fontSize: '20px',
              fontWeight: 700,
              fontFamily: "'Common Place Demo', system-ui, sans-serif",
            }}>
              Relay
            </span>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, padding: '40px' }}>
          <h2 style={{
            color: '#fff',
            fontSize: '36px',
            fontWeight: 700,
            lineHeight: 1.2,
            margin: '0 0 12px',
            fontFamily: "'Common Place Demo', system-ui, sans-serif",
            textShadow: '0 2px 20px rgba(0,0,0,0.8)',
          }}>
            Good things travel through good people.
          </h2>
          <p style={{
            color: 'rgba(255,255,255,0.45)',
            fontSize: '14px',
            margin: 0,
            textShadow: '0 1px 10px rgba(0,0,0,0.6)',
          }}>
            Circle-based networking — post to your connections, relay one hop further.
          </p>
        </div>
      </div>

      {/* ── Right panel: auth form ── */}
      <div
        className="w-full md:w-1/2"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
          position: 'relative',
        }}
      >
        <button
          onClick={() => navigate('/')}
          style={{
            position: 'absolute',
            top: '24px',
            left: '24px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.35)',
            fontSize: '13px',
            cursor: 'pointer',
            padding: 0,
            transition: 'color 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
          onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.35)'}
        >
          <ArrowLeft size={15} /> Back
        </button>

        {/* Mobile-only Relay logo */}
        <div className="flex md:hidden items-center gap-2.5 mb-8">
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: '#2E933C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            fontWeight: 700,
            color: '#fff',
            fontFamily: "'Common Place Demo', system-ui, sans-serif",
          }}>
            R
          </div>
          <span style={{
            color: '#fff',
            fontSize: '18px',
            fontWeight: 700,
            fontFamily: "'Common Place Demo', system-ui, sans-serif",
          }}>
            Relay
          </span>
        </div>

        <div style={{ width: '100%', maxWidth: '400px' }}>
          <h1 style={{
            color: '#fff',
            fontSize: '30px',
            fontWeight: 700,
            margin: '0 0 6px',
            fontFamily: "'Common Place Demo', system-ui, sans-serif",
          }}>
            {isSignUp ? 'Create account' : 'Sign in'}
          </h1>
          <p style={{
            color: 'rgba(255,255,255,0.35)',
            fontSize: '14px',
            margin: '0 0 32px',
          }}>
            {isSignUp
              ? 'Start connecting with the people around you.'
              : 'Welcome back to Relay.'
            }
          </p>

          {/* OAuth buttons */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
            <OAuthButton
              label={isSignUp ? 'Sign up with Apple' : 'Sign in with Apple'}
              icon={<AppleIcon />}
              onClick={() => navigate('/feed')}
            />
            <OAuthButton
              label={isSignUp ? 'Sign up with Google' : 'Sign in with Google'}
              icon={<GoogleIcon />}
              onClick={() => navigate('/feed')}
            />
          </div>

          {/* Divider */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            marginBottom: '24px',
          }}>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
            <span style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px', letterSpacing: '0.03em' }}>or</span>
            <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.08)' }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {isSignUp && (
              <div>
                <label style={labelStyle}>Name</label>
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  style={inputStyle}
                />
              </div>
            )}

            <div>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  style={{ ...inputStyle, paddingRight: '44px' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.25)',
                    cursor: 'pointer',
                    padding: '4px',
                    display: 'flex',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                  onMouseLeave={e => e.currentTarget.style.color = 'rgba(255,255,255,0.25)'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '13px',
                borderRadius: '12px',
                border: 'none',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                background: '#fff',
                color: '#000',
                marginTop: '4px',
                transition: 'opacity 0.2s',
                letterSpacing: '0.01em',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              {isSignUp ? 'Create account' : 'Sign in'}
            </button>
          </form>

          {!isSignUp && (
            <p style={{ textAlign: 'center', marginTop: '20px' }}>
              <button
                onClick={() => {}}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(129,193,75,0.7)',
                  fontSize: '13px',
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px',
                  transition: 'color 0.2s',
                }}
                onMouseEnter={e => e.currentTarget.style.color = '#81C14B'}
                onMouseLeave={e => e.currentTarget.style.color = 'rgba(129,193,75,0.7)'}
              >
                Forgot password?
              </button>
            </p>
          )}

          <p style={{
            textAlign: 'center',
            marginTop: '16px',
            color: 'rgba(255,255,255,0.35)',
            fontSize: '13px',
          }}>
            {isSignUp ? 'Already have an account?' : 'No account?'}{' '}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              style={{
                background: 'none',
                border: 'none',
                color: '#fff',
                fontSize: '13px',
                fontWeight: 600,
                cursor: 'pointer',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
              }}
            >
              {isSignUp ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

const labelStyle = {
  display: 'block',
  color: 'rgba(255,255,255,0.4)',
  fontSize: '12px',
  fontWeight: 500,
  marginBottom: '6px',
  letterSpacing: '0.02em',
}

const inputStyle = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: '12px',
  border: '1px solid rgba(255,255,255,0.1)',
  background: 'rgba(255,255,255,0.04)',
  color: '#fff',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s, box-shadow 0.2s',
}

function OAuthButton({ label, icon, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        width: '100%',
        padding: '12px',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.1)',
        background: 'rgba(255,255,255,0.03)',
        color: '#fff',
        fontSize: '13.5px',
        fontWeight: 500,
        cursor: 'pointer',
        transition: 'all 0.2s',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.07)'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.18)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = 'rgba(255,255,255,0.03)'
        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'
      }}
    >
      {icon}
      {label}
    </button>
  )
}

function AppleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
      <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
    </svg>
  )
}

function GoogleIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  )
}
