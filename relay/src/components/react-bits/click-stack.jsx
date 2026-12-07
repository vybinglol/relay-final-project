'use client'

import React, { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import { cn } from '@/lib/utils'

const SWATCHES = ["01", "02", "03", "04", "05", "06"]

const BUILTIN_CARDS = SWATCHES.map((id) => (
  <div
    key={id}
    style={{
      background: "#ffffff",
      width: "100%",
      height: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#000000",
      fontSize: 56,
      fontWeight: 700,
      fontFamily: "system-ui, sans-serif",
      userSelect: "none",
    }}
  >
    {id}
  </div>
))

const ClickStack = ({
  items,
  cardWidth = 250,
  cardHeight = 300,
  spreadX = 20,
  spreadY = -20,
  duration = 0.35,
  ease = "power3.out",
  borderRadius = 24,
  shadowBlur = 30,
  shadowOpacity = 0.3,
  cardColor = "#ffffff",
  visibleCount = 5,
  depthScale = 0.08,
  depthOpacity = 0,
  className,
  cardClassName,
  opacity = 1,
  ariaLabel = 'Show the next card',
  reducedMotion = false,
  onChange,
  autoPlay = false,
  autoPlayDelay = 4200,
}) => {
  const cards = items ?? BUILTIN_CARDS
  const total = cards.length
  const vis = Math.min(visibleCount, total)

  const seq = useRef([])
  const busy = useRef(false)
  const nodes = useRef([])
  const cfg = useRef({
    spreadX,
    spreadY,
    depthScale,
    depthOpacity,
    vis,
    duration,
    ease,
  })
  const containerRef = useRef(null)
  const paused = useRef(false)

  useEffect(() => {
    cfg.current = {
      spreadX,
      spreadY,
      depthScale,
      depthOpacity,
      vis,
      duration,
      ease,
    }
  })

  const arrange = useCallback((animate) => {
    const c = cfg.current
    seq.current.forEach((itemIdx, rank) => {
      const el = nodes.current[itemIdx]
      if (!el) return

      if (rank >= c.vis) {
        gsap.set(el, { opacity: 0, visibility: "hidden", zIndex: -1 })
        return
      }

      const target = {
        x: rank * c.spreadX,
        y: rank * c.spreadY,
        scale: 1 - rank * c.depthScale,
        opacity: Math.max(0, 1 - rank * c.depthOpacity),
        visibility: "visible",
        zIndex: c.vis - rank,
        rotation: 0,
      }

      if (animate && !reducedMotion) {
        gsap.to(el, { ...target, duration: c.duration, ease: c.ease })
      } else {
        gsap.set(el, target)
      }
    })
  }, [reducedMotion])

  useEffect(() => {
    seq.current = Array.from({ length: total }, (_, i) => i)
    busy.current = false
    arrange(false)
    if (containerRef.current) {
      containerRef.current.style.visibility = "visible"
    }
  }, [total, arrange])

  useEffect(() => {
    if (seq.current.length > 0) arrange(false)
  }, [spreadX, spreadY, depthScale, depthOpacity, vis, arrange])

  useEffect(() => {
    const refs = nodes.current
    return () => {
      refs.forEach((el) => {
        if (el) gsap.killTweensOf(el)
      })
    }
  }, [])

  const cycle = useCallback(() => {
    if (busy.current || total < 2) return

    if (reducedMotion) {
      const moved = seq.current.shift()
      if (moved === undefined) return
      seq.current.push(moved)
      arrange(false)
      onChange?.(seq.current[0])
      return
    }

    busy.current = true

    const c = cfg.current
    const frontIdx = seq.current[0]
    const frontEl = nodes.current[frontIdx]

    if (!frontEl) {
      busy.current = false
      return
    }

    const tl = gsap.timeline({
      onComplete: () => {
        busy.current = false
      },
    })

    tl.to(frontEl, {
      scale: 1.04,
      opacity: 0,
      duration: c.duration * 0.55,
      ease: "power2.in",
      onComplete: () => {
        const moved = seq.current.shift()
        seq.current.push(moved)
        onChange?.(seq.current[0])

        const c2 = cfg.current

        gsap.set(nodes.current[moved], {
          opacity: 0,
          visibility: "hidden",
          zIndex: -1,
        })

        seq.current.forEach((idx, rank) => {
          if (idx === moved) return
          const el = nodes.current[idx]
          if (!el) return

          if (rank >= c2.vis) {
            gsap.set(el, { opacity: 0, visibility: "hidden", zIndex: -1 })
            return
          }

          gsap.to(el, {
            x: rank * c2.spreadX,
            y: rank * c2.spreadY,
            scale: 1 - rank * c2.depthScale,
            opacity: Math.max(0, 1 - rank * c2.depthOpacity),
            visibility: "visible",
            zIndex: c2.vis - rank,
            duration: c2.duration * 0.65,
            ease: "power2.out",
          })
        })

        const movedRank = seq.current.indexOf(moved)
        const movedEl = nodes.current[moved]

        if (movedRank < c2.vis && movedEl) {
          gsap.set(movedEl, {
            x: movedRank * c2.spreadX,
            y: movedRank * c2.spreadY,
            scale: 1 - movedRank * c2.depthScale,
            opacity: 0,
            visibility: "visible",
            zIndex: c2.vis - movedRank,
          })
          gsap.to(movedEl, {
            opacity: Math.max(0, 1 - movedRank * c2.depthOpacity),
            duration: c2.duration * 0.5,
            delay: c2.duration * 0.2,
            ease: "power1.out",
          })
        }
      },
    })
  }, [arrange, onChange, reducedMotion, total])

  useEffect(() => {
    if (!autoPlay || reducedMotion || total < 2) return
    const timer = window.setInterval(() => {
      if (!paused.current && !document.hidden) cycle()
    }, autoPlayDelay)
    return () => window.clearInterval(timer)
  }, [autoPlay, autoPlayDelay, cycle, reducedMotion, total])

  return (
    <button
      type="button"
      aria-label={ariaLabel}
      ref={containerRef}
      onClick={cycle}
      onPointerEnter={() => { paused.current = true }}
      onPointerLeave={() => { paused.current = false }}
      onFocus={() => { paused.current = true }}
      onBlur={() => { paused.current = false }}
      className={cn(
        "relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden border-0 bg-transparent p-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current",
        className,
      )}
      style={{ opacity, visibility: 'visible' }}
    >
      {cards.map((content, idx) => (
        <div
          key={idx}
          ref={(el) => { nodes.current[idx] = el }}
          className={cn("absolute overflow-hidden", cardClassName)}
          style={{
            width: cardWidth,
            height: cardHeight,
            borderRadius,
            background: cardColor,
            boxShadow: `0 ${Math.round(shadowBlur * 0.15)}px ${Math.round(
              shadowBlur * 0.5,
            )}px rgba(0,0,0,${(shadowOpacity * 0.5).toFixed(
              2,
            )}), 0 ${Math.round(shadowBlur * 0.4)}px ${shadowBlur}px rgba(0,0,0,${shadowOpacity})`,
            willChange: "transform, opacity",
          }}
        >
          {content}
        </div>
      ))}
    </button>
  )
}

ClickStack.displayName = "ClickStack"

export default ClickStack
