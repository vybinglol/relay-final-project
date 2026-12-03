import { useState, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { DarkVeil } from '../components/DarkVeil'
import { Eye, EyeOff, ArrowLeft, Loader2, ShieldCheck, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../data/AuthContext'

const font = "'Geist Variable', sans-serif"
const serifFont = "'Playfair Display', Georgia, serif"
const MOCK_2FA_CODE = '111111'

export default function AuthPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { signIn, signUp } = useAuth()

  const [isSignUp, setIsSignUp] = useState(searchParams.get('mode') === 'signup')
  const [showPassword, setShowPassword] = useState(false)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // 2FA state: 'form' | 'headsup' | 'verify' | 'success'
  const [step, setStep] = useState('form')
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', ''])
  const [otpError, setOtpError] = useState('')
  const otpRefs = useRef([])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      if (isSignUp) {
        if (!name.trim()) { setError('Name is required.'); setSubmitting(false); return }
        await signUp(email, password, name.trim())
      } else {
        await signIn(email, password)
      }
      setSubmitting(false)
      setStep('headsup')
    } catch (err) {
      setError(err.message)
      setSubmitting(false)
    }
  }

  function handleOtpChange(index, value) {
    const digit = value.replace(/[^0-9]/g, '')
    const newValues = [...otpValues]
    newValues[index] = digit
    setOtpValues(newValues)
    setOtpError('')
    if (digit && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  function handleOtpKeyDown(index, e) {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  function handleOtpPaste(e) {
    e.preventDefault()
    const paste = e.clipboardData.getData('text').replace(/[^0-9]/g, '').slice(0, 6)
    const newValues = [...otpValues]
    paste.split('').forEach((char, i) => { newValues[i] = char })
    setOtpValues(newValues)
    const nextFocus = Math.min(paste.length, 5)
    otpRefs.current[nextFocus]?.focus()
  }

  function handleVerify(e) {
    e.preventDefault()
    const code = otpValues.join('')
    if (code === MOCK_2FA_CODE) {
      setStep('success')
      setTimeout(() => navigate('/feed'), 1500)
    } else {
      setOtpError('Invalid code. Please try again.')
      setOtpValues(['', '', '', '', '', ''])
      otpRefs.current[0]?.focus()
    }
  }

  return (
    <div style={{
      display: 'flex',
      minHeight: '100svh',
      background: '#0d120e',
    }}>

      {/* Left panel: branding + DarkVeil */}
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
            color="#2a5c1e"
            speed={0.8}
            brightness={0.5}
            glow={0.4}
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
              background: '#3d7a2a',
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
              color: '#c4ceab',
              fontSize: '20px',
              fontWeight: 700,
              fontFamily: "'Common Place Demo', system-ui, sans-serif",
            }}>
              Relay
            </span>
          </div>
        </div>

        <div style={{ position: 'relative', zIndex: 1, padding: '40px 40px 56px' }}>
          <h2 style={{
            color: '#c4ceab',
            fontSize: '38px',
            fontWeight: 400,
            lineHeight: 1.2,
            margin: '0 0 16px',
            fontFamily: serifFont,
          }}>
            Good things travel through good people.
          </h2>
          <p style={{
            color: 'rgba(196,206,171,0.4)',
            fontSize: '13px',
            margin: 0,
            letterSpacing: '0.02em',
            fontFamily: font,
            lineHeight: 1.7,
          }}>
            Circle-based networking — post to your connections, relay one hop further.
          </p>
        </div>
      </div>

      {/* Right panel: auth form */}
      <div
        className="w-full md:w-1/2"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '40px 24px',
          position: 'relative',
          background: '#111810',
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
            color: 'rgba(196,206,171,0.3)',
            fontSize: '13px',
            cursor: 'pointer',
            padding: 0,
            fontFamily: font,
            letterSpacing: '0.05em',
            transition: 'color 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.color = 'rgba(196,206,171,0.6)'}
          onMouseLeave={e => e.currentTarget.style.color = 'rgba(196,206,171,0.3)'}
        >
          <ArrowLeft size={15} /> Back
        </button>

        {/* Mobile-only Relay logo */}
        <div className="flex md:hidden items-center gap-2.5 mb-8">
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: '#3d7a2a',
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
            color: '#c4ceab',
            fontSize: '18px',
            fontWeight: 700,
            fontFamily: "'Common Place Demo', system-ui, sans-serif",
          }}>
            Relay
          </span>
        </div>

        <div style={{ width: '100%', maxWidth: '400px' }}>

          {/* ── Step: Credential form ── */}
          {step === 'form' && (
            <>
              <h1 style={{
                color: '#c4ceab',
                fontSize: '32px',
                fontWeight: 400,
                margin: '0 0 8px',
                fontFamily: serifFont,
              }}>
                {isSignUp ? 'Create account' : 'Welcome back'}
              </h1>
              <p style={{
                color: 'rgba(196,206,171,0.35)',
                fontSize: '14px',
                margin: '0 0 36px',
                fontFamily: font,
              }}>
                {isSignUp
                  ? 'Start connecting with the people around you.'
                  : 'Sign in to your Relay account.'
                }
              </p>

              {error && (
                <div style={{
                  background: 'rgba(224,112,112,0.08)',
                  border: '1px solid rgba(224,112,112,0.2)',
                  borderRadius: '14px',
                  padding: '12px 16px',
                  marginBottom: '20px',
                  color: '#e07070',
                  fontSize: '13px',
                  fontFamily: font,
                }}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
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
                        color: 'rgba(196,206,171,0.25)',
                        cursor: 'pointer',
                        padding: '4px',
                        display: 'flex',
                        transition: 'color 0.2s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.color = 'rgba(196,206,171,0.5)'}
                      onMouseLeave={e => e.currentTarget.style.color = 'rgba(196,206,171,0.25)'}
                    >
                      {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '50px',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: submitting ? 'default' : 'pointer',
                    background: submitting ? '#2d5a1f' : '#3d7a2a',
                    color: '#fff',
                    marginTop: '4px',
                    transition: 'all 0.3s ease',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    fontFamily: font,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                  onMouseEnter={e => {
                    if (!submitting) {
                      e.currentTarget.style.background = '#4a8c35'
                      e.currentTarget.style.boxShadow = '0 4px 20px rgba(61,122,42,0.3)'
                    }
                  }}
                  onMouseLeave={e => {
                    if (!submitting) {
                      e.currentTarget.style.background = '#3d7a2a'
                      e.currentTarget.style.boxShadow = 'none'
                    }
                  }}
                >
                  {submitting && <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />}
                  {isSignUp ? 'Create account' : 'Sign in'}
                </button>
              </form>

              <p style={{
                textAlign: 'center',
                marginTop: '16px',
                color: 'rgba(196,206,171,0.3)',
                fontSize: '13px',
                fontFamily: font,
              }}>
                {isSignUp ? 'Already have an account?' : 'No account?'}{' '}
                <button
                  onClick={() => { setIsSignUp(!isSignUp); setError('') }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#c4ceab',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                    fontFamily: font,
                  }}
                >
                  {isSignUp ? 'Sign in' : 'Sign up'}
                </button>
              </p>
            </>
          )}

          {/* ── Step: Heads-up notice ── */}
          {step === 'headsup' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'rgba(61,122,42,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
              }}>
                <ShieldCheck size={28} style={{ color: '#5a9e3e' }} />
              </div>
              <h1 style={{
                color: '#c4ceab',
                fontSize: '28px',
                fontWeight: 400,
                margin: '0 0 12px',
                fontFamily: serifFont,
              }}>
                Two-Factor Authentication
              </h1>
              <p style={{
                color: 'rgba(196,206,171,0.4)',
                fontSize: '14px',
                margin: '0 0 32px',
                fontFamily: font,
                lineHeight: 1.6,
              }}>
                To complete {isSignUp ? 'registration' : 'login'}, you must enter a 6-digit verification code.
              </p>
              <div style={{
                background: 'rgba(61,122,42,0.1)',
                border: '1px solid rgba(61,122,42,0.25)',
                borderRadius: '14px',
                padding: '16px',
                marginBottom: '28px',
              }}>
                <p style={{
                  color: 'rgba(196,206,171,0.5)',
                  fontSize: '12px',
                  margin: '0 0 6px',
                  fontFamily: font,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                }}>
                  Your verification code
                </p>
                <p style={{
                  color: '#c4ceab',
                  fontSize: '32px',
                  fontWeight: 700,
                  margin: 0,
                  fontFamily: font,
                  letterSpacing: '0.3em',
                }}>
                  111 111
                </p>
              </div>
              <button
                onClick={() => setStep('verify')}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: '50px',
                  border: 'none',
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: '#3d7a2a',
                  color: '#fff',
                  transition: 'all 0.3s ease',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  fontFamily: font,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = '#4a8c35'
                  e.currentTarget.style.boxShadow = '0 4px 20px rgba(61,122,42,0.3)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = '#3d7a2a'
                  e.currentTarget.style.boxShadow = 'none'
                }}
              >
                Continue
              </button>
            </div>
          )}

          {/* ── Step: OTP input ── */}
          {step === 'verify' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'rgba(61,122,42,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
              }}>
                <ShieldCheck size={28} style={{ color: '#5a9e3e' }} />
              </div>
              <h1 style={{
                color: '#c4ceab',
                fontSize: '28px',
                fontWeight: 400,
                margin: '0 0 12px',
                fontFamily: serifFont,
              }}>
                Enter Verification Code
              </h1>
              <p style={{
                color: 'rgba(196,206,171,0.4)',
                fontSize: '14px',
                margin: '0 0 32px',
                fontFamily: font,
                lineHeight: 1.6,
              }}>
                Enter the 6-digit code shown on the previous screen.
              </p>

              {otpError && (
                <div style={{
                  background: 'rgba(224,112,112,0.08)',
                  border: '1px solid rgba(224,112,112,0.2)',
                  borderRadius: '14px',
                  padding: '12px 16px',
                  marginBottom: '20px',
                  color: '#e07070',
                  fontSize: '13px',
                  fontFamily: font,
                }}>
                  {otpError}
                </div>
              )}

              <form onSubmit={handleVerify}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '10px',
                  marginBottom: '28px',
                }}>
                  {otpValues.map((val, i) => (
                    <input
                      key={i}
                      ref={el => otpRefs.current[i] = el}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={val}
                      onChange={e => handleOtpChange(i, e.target.value)}
                      onKeyDown={e => handleOtpKeyDown(i, e)}
                      onPaste={i === 0 ? handleOtpPaste : undefined}
                      autoFocus={i === 0}
                      style={{
                        width: '48px',
                        height: '58px',
                        fontSize: '24px',
                        textAlign: 'center',
                        border: '1px solid rgba(196,206,171,0.15)',
                        borderRadius: '12px',
                        background: 'rgba(196,206,171,0.04)',
                        color: '#e8eee0',
                        outline: 'none',
                        fontFamily: font,
                        fontWeight: 600,
                        transition: 'border-color 0.2s, box-shadow 0.2s',
                        caretColor: '#5a9e3e',
                      }}
                      onFocus={e => {
                        e.target.style.borderColor = 'rgba(90,158,62,0.5)'
                        e.target.style.boxShadow = '0 0 0 3px rgba(90,158,62,0.1)'
                      }}
                      onBlur={e => {
                        e.target.style.borderColor = 'rgba(196,206,171,0.15)'
                        e.target.style.boxShadow = 'none'
                      }}
                    />
                  ))}
                </div>

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    padding: '14px',
                    borderRadius: '50px',
                    border: 'none',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: '#3d7a2a',
                    color: '#fff',
                    transition: 'all 0.3s ease',
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    fontFamily: font,
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = '#4a8c35'
                    e.currentTarget.style.boxShadow = '0 4px 20px rgba(61,122,42,0.3)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = '#3d7a2a'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  Verify
                </button>
              </form>

              <button
                onClick={() => setStep('headsup')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'rgba(196,206,171,0.35)',
                  fontSize: '13px',
                  cursor: 'pointer',
                  marginTop: '16px',
                  fontFamily: font,
                  textDecoration: 'underline',
                  textUnderlineOffset: '3px',
                }}
              >
                Show code again
              </button>
            </div>
          )}

          {/* ── Step: Success ── */}
          {step === 'success' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: '56px',
                height: '56px',
                borderRadius: '50%',
                background: 'rgba(61,122,42,0.15)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 24px',
              }}>
                <CheckCircle2 size={28} style={{ color: '#5a9e3e' }} />
              </div>
              <h1 style={{
                color: '#c4ceab',
                fontSize: '28px',
                fontWeight: 400,
                margin: '0 0 12px',
                fontFamily: serifFont,
              }}>
                Verification Complete
              </h1>
              <p style={{
                color: 'rgba(196,206,171,0.4)',
                fontSize: '14px',
                margin: '0 0 24px',
                fontFamily: font,
                lineHeight: 1.6,
              }}>
                Two-factor authentication successful. Redirecting you now...
              </p>
              <Loader2 size={20} style={{ color: '#5a9e3e', animation: 'spin 1s linear infinite' }} />
            </div>
          )}

        </div>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

const labelStyle = {
  display: 'block',
  color: 'rgba(196,206,171,0.4)',
  fontSize: '11px',
  fontWeight: 600,
  marginBottom: '6px',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  fontFamily: "'Geist Variable', sans-serif",
}

const inputStyle = {
  width: '100%',
  padding: '13px 16px',
  borderRadius: '14px',
  border: '1px solid rgba(196,206,171,0.1)',
  background: 'rgba(196,206,171,0.04)',
  color: '#e8eee0',
  fontSize: '14px',
  outline: 'none',
  boxSizing: 'border-box',
  fontFamily: "'Geist Variable', sans-serif",
  transition: 'border-color 0.2s, box-shadow 0.2s',
}
