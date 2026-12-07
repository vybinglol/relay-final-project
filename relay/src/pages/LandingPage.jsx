import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BellRing,
  CalendarDays,
  CarFront,
  Check,
  CircleStop,
  HandHeart,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  UserRound,
  UsersRound,
} from 'lucide-react'
import ClickStack from '@/components/react-bits/click-stack'
import DottedWaves from '@/components/react-bits/dotted-waves'
import FrameBorder from '@/components/react-bits/frame-border'
import RingField from '@/components/react-bits/ring-field'
import StaggeredText from '@/components/react-bits/staggered-text'
import StippleGradient from '@/components/react-bits/stipple-gradient'
import {
  AUTH_URLS,
  CAMPUS_MOMENTS,
  KIND_LABELS,
  POST_EXAMPLES,
} from '@/data/landingContent'
import './landing-page.css'

const KIND_ICONS = {
  ask: CarFront,
  offer: HandHeart,
  notice: BellRing,
  event: CalendarDays,
}

const KIND_CARD_STYLES = {
  ask: 'bg-[#f5f1e8] text-[#10120f]',
  offer: 'bg-[#79e45b] text-[#10120f]',
  notice: 'bg-[#214c32] text-[#f5f1e8]',
  event: 'bg-[#d9ff70] text-[#10120f]',
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  return reduced
}

function useScrollReveal(reducedMotion) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('.relay-landing [data-reveal]'))

    if (reducedMotion || !('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.14 },
    )

    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [reducedMotion])
}

function RelayMark({ compact = false }) {
  return (
    <span className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-[-0.04em]">
      <span
        className={`grid place-items-center rounded-[7px] bg-[#10120f] text-[#f5f1e8] ${compact ? 'size-8 text-sm' : 'size-9 text-base'}`}
        aria-hidden="true"
      >
        R
      </span>
      Relay
    </span>
  )
}

function ArrowLink({ href, onClick, children, variant = 'dark' }) {
  const variants = {
    dark: 'bg-[#10120f] text-[#f5f1e8] hover:bg-[#214c32]',
    green: 'bg-[#79e45b] text-[#10120f] hover:bg-[#8def72]',
    light: 'border border-[#f5f1e8]/30 bg-transparent text-[#f5f1e8] hover:bg-[#f5f1e8] hover:text-[#10120f]',
  }

  return (
    <a
      href={href}
      onClick={onClick}
      className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-5 font-mono text-[0.72rem] font-medium uppercase tracking-[0.13em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current ${variants[variant]}`}
    >
      {children}
      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
    </a>
  )
}

function PostCard({ post, featured = false }) {
  const Icon = KIND_ICONS[post.kind]

  return (
    <div
      className={`flex h-full w-full flex-col justify-between overflow-hidden rounded-[18px] border border-[#10120f]/20 p-5 ${KIND_CARD_STYLES[post.kind]} ${featured ? 'min-h-[22rem]' : 'min-h-[25rem]'}`}
    >
      <div>
        <div className="mb-8 flex items-center justify-between">
          <span className={`font-mono text-[0.63rem] font-medium uppercase tracking-[0.17em] ${post.kind === 'notice' ? 'opacity-90' : 'opacity-70'}`}>
            {post.eyebrow}
          </span>
          <span className="grid size-10 place-items-center rounded-full border border-current/25" aria-hidden="true">
            <Icon className="size-4" />
          </span>
        </div>
        <h3 className="max-w-[12ch] text-[2rem] font-extrabold leading-[0.98] tracking-[-0.055em]">
          {post.title}
        </h3>
        <p className={`mt-4 max-w-[23ch] text-sm font-medium leading-6 ${post.kind === 'notice' ? 'opacity-90' : 'opacity-70'}`}>{post.body}</p>
      </div>
      <div className="flex items-end justify-between border-t border-current/20 pt-4">
        <span className="grid size-9 place-items-center rounded-full bg-current text-xs font-extrabold">
          <span className={post.kind === 'notice' ? 'text-[#214c32]' : 'text-[#f5f1e8]'}>{post.author}</span>
        </span>
        <span className={`font-mono text-[0.62rem] uppercase tracking-[0.12em] ${post.kind === 'notice' ? 'opacity-90' : 'opacity-70'}`}>{post.detail}</span>
      </div>
    </div>
  )
}

export default function LandingPage() {
  const navigate = useNavigate()
  const reducedMotion = useReducedMotion()
  const [activeCard, setActiveCard] = useState(0)
  const [isPlaying, setIsPlaying] = useState(true)

  useScrollReveal(reducedMotion)

  const stackCards = useMemo(
    () => POST_EXAMPLES.map((post) => <PostCard key={post.kind} post={post} featured />),
    [],
  )

  const handleNav = (url) => (e) => {
    e.preventDefault()
    navigate(url)
  }

  return (
    <div className="relay-landing min-h-screen overflow-x-clip bg-[#f5f1e8] text-[#10120f] selection:bg-[#79e45b] selection:text-[#10120f]">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
        <nav
          aria-label="Primary navigation"
          className="mx-auto flex min-h-14 max-w-[96rem] items-center justify-between rounded-[12px] border border-[#10120f]/20 bg-[#f5f1e8]/90 px-3.5 shadow-[0_8px_30px_rgba(16,18,15,0.08)] backdrop-blur-xl sm:px-4"
        >
          <a href="#top" className="rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#10120f]" aria-label="Relay home">
            <RelayMark compact />
          </a>

          <div className="hidden items-center gap-7 lg:flex">
            <a className="nav-link" href="#how-it-works">How it works</a>
            <a className="nav-link" href="#post-types">Post types</a>
            <a className="nav-link" href="#safety">Safety</a>
          </div>

          <div className="flex items-center gap-2">
            <a className="nav-login hidden sm:inline-flex" href={AUTH_URLS.login} onClick={handleNav(AUTH_URLS.login)}>Log in</a>
            <a className="nav-join" href={AUTH_URLS.signup} onClick={handleNav(AUTH_URLS.signup)}>
              <span className="hidden sm:inline">Join your circle</span>
              <span className="sm:hidden">Join</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          </div>
        </nav>
      </header>

      <main id="main-content">
        <section id="top" className="hero-shell scroll-mt-24">
          <div className="reactbits-hero-bg" aria-hidden="true">
            <StippleGradient
              colors={['#79e45b', '#f5f1e8']}
              backgroundColor="#f5f1e8"
              drift={20}
              speed={0.42}
              warp={0.72}
              scale={1.15}
              layers={8}
              spread={1.45}
              angle={-18}
              levels={5}
              pixelSize={1.25}
              seed={7}
              interactive={!reducedMotion}
              stir={0.55}
              tide={0.7}
              paused={reducedMotion}
              quality={0.62}
            />
          </div>
          <div className="hero-grid" aria-hidden="true" />
          <div className="relative z-10 mx-auto grid min-h-[100svh] min-w-0 max-w-[96rem] items-center gap-10 px-5 pb-20 pt-28 lg:grid-cols-[minmax(0,1.25fr)_minmax(23rem,0.75fr)] lg:px-10 lg:pb-12 lg:pt-28">
            <div className="relative z-10 min-w-0 pt-5 lg:pt-0">
              <p className="eyebrow hero-reveal hero-reveal-1">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Circle-based networking
              </p>
              <h1 className="hero-title">
                <StaggeredText as="span" text="Good things" segmentBy="words" delay={70} duration={0.72} direction="bottom" blur={false} className="hero-line" />
                <StaggeredText as="span" text="travel through" segmentBy="words" delay={70} duration={0.72} direction="bottom" blur={false} className="hero-line text-[#214c32]" />
                <StaggeredText as="span" text="good people." segmentBy="words" delay={70} duration={0.72} direction="bottom" blur={false} className="hero-line" />
              </h1>
              <div className="hero-copy-row hero-reveal hero-reveal-3">
                <p className="max-w-xl text-base font-medium leading-7 text-[#10120f]/70 sm:text-lg sm:leading-8">
                  Useful posts move through people you know—and stop after one extra hop.
                </p>
                <div className="mt-7">
                  <ArrowLink href={AUTH_URLS.signup} onClick={handleNav(AUTH_URLS.signup)} variant="dark">Join your circle</ArrowLink>
                </div>
              </div>
            </div>

            <div className="hero-card-stage hero-reveal hero-reveal-3">
              <div className="absolute inset-x-5 top-5 flex items-center justify-between font-mono text-[0.62rem] uppercase tracking-[0.16em] text-[#10120f]/65">
                <span>Live from your circle</span>
                <span>{String(activeCard + 1).padStart(2, '0')} / 04</span>
              </div>
              <div className="h-[30rem] w-full pt-10 sm:h-[31rem]">
                <ClickStack
                  items={stackCards}
                  cardWidth={280}
                  cardHeight={352}
                  spreadX={12}
                  spreadY={-12}
                  depthScale={0.055}
                  depthOpacity={0.08}
                  shadowBlur={34}
                  shadowOpacity={0.22}
                  visibleCount={4}
                  reducedMotion={reducedMotion}
                  autoPlay={isPlaying && !reducedMotion}
                  autoPlayDelay={4300}
                  onChange={setActiveCard}
                  ariaLabel={`Show next example post. Currently showing ${KIND_LABELS[POST_EXAMPLES[activeCard].kind]}.`}
                  className="text-[#10120f]"
                />
              </div>
              <div className="absolute inset-x-5 bottom-5 flex items-center justify-between">
                <div className="flex gap-1.5" aria-hidden="true">
                  {POST_EXAMPLES.map((post, index) => (
                    <span
                      key={post.kind}
                      className={`h-1.5 rounded-full transition-[width,background-color] ${index === activeCard ? 'w-7 bg-[#10120f]' : 'w-1.5 bg-[#10120f]/25'}`}
                    />
                  ))}
                </div>
                {!reducedMotion && (
                  <button
                    type="button"
                    className="motion-toggle"
                    onClick={() => setIsPlaying((value) => !value)}
                    aria-label={isPlaying ? 'Pause rotating post examples' : 'Play rotating post examples'}
                  >
                    {isPlaying ? <Pause className="size-3.5" aria-hidden="true" /> : <Play className="size-3.5" aria-hidden="true" />}
                    {isPlaying ? 'Pause' : 'Play'}
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="section-shell scroll-mt-20 bg-[#f5f1e8]">
          <div className="mx-auto max-w-[96rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-10 lg:py-40">
            <div className="section-heading" data-reveal>
              <p className="eyebrow"><span>01</span> Made for real student life</p>
              <StaggeredText as="h2" text="Small asks. Short hops. Real people." segmentBy="words" delay={52} duration={0.62} direction="bottom" blur={false} className="display-heading max-w-[13ch]" />
            </div>

            <div className="mt-16 border-t border-[#10120f]/25 sm:mt-24">
              {CAMPUS_MOMENTS.map((moment) => {
                const Icon = KIND_ICONS[moment.kind]
                return (
                  <article className="moment-row" data-reveal key={moment.kind}>
                    <span className="font-mono text-xs tracking-[0.14em] text-[#10120f]/50">{moment.index}</span>
                    <span className="moment-icon" aria-hidden="true"><Icon className="size-5" /></span>
                    <h3>{moment.title}</h3>
                    <p>{moment.description}</p>
                    <ArrowRight className="moment-arrow" aria-hidden="true" />
                  </article>
                )
              })}
            </div>
          </div>
        </section>

        <section id="post-types" className="relative scroll-mt-20 overflow-hidden bg-[#10120f] text-[#f5f1e8]">
          <div className="reactbits-section-bg" aria-hidden="true">
            <DottedWaves
              colors={['#79e45b', '#f5f1e8']}
              backgroundColor="#10120f"
              pattern="wave"
              spacing={20}
              size={2.4}
              jump={1.35}
              speed={0.16}
              frequency={0.055}
              turbulence={0.16}
              drift={0.035}
              depth={0.7}
              shape="circle"
              tilt={-8}
              perspective={1.5}
              colorBy="depth"
              glow={0.55}
              softness={0.2}
              opacity={0.42}
              fade={0.72}
              interactive={!reducedMotion}
              wake={0.6}
              splash={0.8}
              paused={reducedMotion}
              quality={0.55}
            />
          </div>
          <div className="relative z-10 mx-auto max-w-[96rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-10 lg:py-40">
            <div>
              <div data-reveal>
                <p className="eyebrow text-[#79e45b]"><span>02</span> Four ways to post</p>
                <StaggeredText as="h2" text="Say what kind of help it is." segmentBy="words" delay={52} duration={0.62} direction="bottom" blur={false} className="display-heading max-w-[10ch]" />
              </div>
            </div>

            <div className="mt-16 grid gap-3 sm:grid-cols-2 xl:grid-cols-4" data-reveal>
              {POST_EXAMPLES.map((post) => (
                <article key={post.kind}>
                  <PostCard post={post} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="network-section">
          <div className="mx-auto max-w-[96rem] px-5 py-24 sm:px-8 sm:py-32 lg:px-10 lg:py-40">
            <div className="section-heading" data-reveal>
              <p className="eyebrow"><span>03</span> Reach without the broadcast</p>
              <StaggeredText as="h2" text="One circle. One extra hop. Then it stops." segmentBy="words" delay={52} duration={0.62} direction="bottom" blur={false} className="display-heading max-w-[12ch]" />
              <p className="section-intro">Your Circle can relay a post once to their direct connections.</p>
            </div>

            <div className="network-map" data-reveal>
              <div className="network-node network-you">
                <span className="node-icon"><UserRound className="size-5" /></span>
                <span className="node-label">You</span>
                <span className="node-meta">Original post</span>
              </div>

              <div className="relay-path" aria-hidden="true"><span /></div>

              <div className="network-node network-circle">
                <span className="node-icon"><UsersRound className="size-5" /></span>
                <span className="node-label">Your Circle</span>
                <span className="node-meta">Direct connections</span>
              </div>

              <div className="relay-path relay-path-second" aria-hidden="true"><span /></div>

              <div className="network-node network-hop">
                <span className="node-icon"><UsersRound className="size-5" /></span>
                <span className="node-label">One hop away</span>
                <span className="node-meta">Friends of friends</span>
              </div>

              <div className="stop-marker">
                <CircleStop className="size-5" aria-hidden="true" />
                Relay stops here
              </div>
            </div>

            <div className="group-rule" data-reveal>
              <div>
                <h3>Groups don't relay.</h3>
              </div>
              <div className="group-diagram" aria-label="You post to a group. The post does not relay beyond that group.">
                <span>You</span><ArrowRight className="size-4" aria-hidden="true" /><span>Group</span><span className="group-stop">No relay</span>
              </div>
            </div>
          </div>
        </section>

        <section id="safety" className="scroll-mt-20 bg-[#79e45b] text-[#10120f]">
          <div className="mx-auto grid max-w-[96rem] gap-16 px-5 py-24 sm:px-8 sm:py-32 lg:grid-cols-[1fr_0.9fr] lg:px-10 lg:py-40">
            <div data-reveal>
              <p className="eyebrow"><span>04</span> Safety is in reach</p>
              <StaggeredText as="h2" text="Built with an exit." segmentBy="words" delay={58} duration={0.62} direction="bottom" blur={false} className="display-heading max-w-[9ch]" />
            </div>

            <div data-reveal>
              <FrameBorder
                colors={['#10120f', '#f5f1e8']}
                backgroundColor="rgba(245, 241, 232, 0.34)"
                radius={20}
                lineWidth={1.2}
                inset={1}
                glow={0.9}
                glowWidth={13}
                noise={0.32}
                noiseScale={2.4}
                flowSpeed={0.58}
                pulseSpeed={0.8}
                idlePulses={2}
                idleSpeed={0.55}
                idleStrength={0.65}
                intensity={0.9}
                opacity={0.9}
                grain={0.04}
                interactive={!reducedMotion}
                paused={reducedMotion}
                dpr={1.4}
                height="auto"
                className="safety-frame"
              >
                <div className="safety-panel">
                  <div className="safety-row">
                    <span><ShieldCheck className="size-5" aria-hidden="true" /></span>
                    <div><h3>Report a post</h3><p>Flag it from the post menu.</p></div>
                    <Check className="size-5" aria-hidden="true" />
                  </div>
                  <div className="safety-row">
                    <span><UserRound className="size-5" aria-hidden="true" /></span>
                    <div><h3>Block an account</h3><p>Remove them from your network.</p></div>
                    <Check className="size-5" aria-hidden="true" />
                  </div>
                  <div className="rounded-[14px] bg-[#10120f] p-5 text-[#f5f1e8]">
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.15em] text-[#79e45b]">Worth knowing</p>
                    <p className="mt-3 text-sm leading-6 text-[#f5f1e8]/70">Unblocking does not restore a connection. Send a new request to reconnect.</p>
                  </div>
                </div>
              </FrameBorder>
            </div>
          </div>
        </section>

        <section className="cta-section">
          <div className="reactbits-cta-bg" aria-hidden="true">
            <RingField
              colors={['#79e45b', '#214c32']}
              backgroundColor="#10120f"
              mode="glow"
              rings={13}
              particles={28000}
              thickness={0.24}
              folds={4}
              fold={0.75}
              dust={0.2}
              innerRadius={0.28}
              outerRadius={1.55}
              flow="outward"
              flowSpeed={0.035}
              morph={0.09}
              lobes={4}
              turbulence={0.28}
              morphSpeed={0.065}
              twist={0.22}
              particleSize={1.1}
              sparkle={0.06}
              prism={0.02}
              twinkle={0.16}
              fade={0.32}
              glow={0.5}
              intensity={0.78}
              grain={0.18}
              interactive={!reducedMotion}
              push={0.55}
              pulse={0.7}
              paused={reducedMotion}
              quality={0.6}
            />
          </div>
          <div className="relative z-10 mx-auto flex min-h-[75svh] max-w-[96rem] flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
            <StaggeredText as="h2" text="Pass something useful along." segmentBy="words" delay={68} duration={0.7} direction="bottom" blur={false} className="cta-heading" />
            <div className="mt-10 flex flex-wrap justify-center gap-3" data-reveal>
              <ArrowLink href={AUTH_URLS.signup} onClick={handleNav(AUTH_URLS.signup)} variant="green">Join your circle</ArrowLink>
              <ArrowLink href={AUTH_URLS.login} onClick={handleNav(AUTH_URLS.login)} variant="light">Log in</ArrowLink>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-[#f5f1e8] px-5 py-7 text-[#10120f] sm:px-8 lg:px-10">
        <div className="mx-auto flex max-w-[96rem] flex-col gap-6 border-t border-[#10120f]/20 pt-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <RelayMark />
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 font-mono text-[0.66rem] uppercase tracking-[0.13em]">
            <a className="footer-link" href="#how-it-works">How it works</a>
            <a className="footer-link" href="#post-types">Post types</a>
            <a className="footer-link" href="#safety">Safety</a>
            <a className="footer-link" href="#top">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  )
}
