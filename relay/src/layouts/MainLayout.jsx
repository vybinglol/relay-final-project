// MainLayout.jsx — Shared layout for all app screens (everything after the landing page).
// Desktop: sidebar nav on the left (96px wide), page content fills the rest.
// Mobile: nav collapses to a hamburger/bottom bar, content uses full width.
// DarkVeil provides the animated background that reacts to the cursor.

import { Outlet } from 'react-router-dom'
import { Navigation4 } from '../components/blocks/navigation-4'
import { DarkVeil } from '../components/DarkVeil'

export default function MainLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '100svh', background: '#000', position: 'relative' }}>
      {/* DarkVeil animated background — sits behind everything */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
        <DarkVeil
          color="#2E933C"
          speed={1.2}
          brightness={0.6}
          glow={0.5}
          grain={0.04}
          quality={0.5}
          mouseInteraction={false}
        />
      </div>

      {/* Left sidebar nav — the Navigation4 component handles its own responsive hiding */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <Navigation4 />
      </div>

      {/* Page content — 96px left margin on desktop to clear the sidebar, full width on mobile */}
      <main style={{ flex: 1, position: 'relative', zIndex: 1 }} className="md:ml-24">
        <Outlet />
      </main>
    </div>
  )
}
