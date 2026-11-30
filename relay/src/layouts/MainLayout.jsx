import { Outlet } from 'react-router-dom'
import { Navigation4 } from '../components/blocks/navigation-4'
import { DarkVeil } from '../components/DarkVeil'

export default function MainLayout() {
  return (
    <div style={{ display: 'flex', minHeight: '100svh', background: '#0d120e', position: 'relative' }}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
        <DarkVeil
          color="#2a5c1e"
          speed={0.8}
          brightness={0.45}
          glow={0.35}
          grain={0.04}
          quality={0.5}
          mouseInteraction={false}
        />
      </div>

      <div style={{ position: 'relative', zIndex: 2 }}>
        <Navigation4 />
      </div>

      <main style={{ flex: 1, position: 'relative', zIndex: 1 }} className="md:ml-24">
        <Outlet />
      </main>
    </div>
  )
}
