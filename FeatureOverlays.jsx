import React, { useEffect, useRef, useState } from 'react'
import styles from '../styles/GameScreen.module.css'
import gameState from '../game/gameState'

export function TopButtons({ gameRef }) {
  const [toast, setToast] = useState(false)

  useEffect(() => {
    const onSnap = () => {
      setToast(true)
      setTimeout(() => setToast(false), 2000)
    }
    gameState.on('snapshot_taken', onSnap)
    return () => gameState.off('snapshot_taken', onSnap)
  }, [])

  const handleMathMode = () => {
    const scene = gameRef.current?.scene?.getScene('GameScene')
    if (scene) scene.toggleMathMode()
  }

  const handleSnapshot = () => {
    const scene = gameRef.current?.scene?.getScene('GameScene')
    if (scene) scene.takeSnapshot()
  }

  return (
    <>
      <div style={{ position: 'absolute', top: 12, right: 12, zIndex: 100, display: 'flex', gap: 8 }}>
        <button
          onClick={handleSnapshot}
          style={{
            background: 'rgba(0, 245, 255, 0.1)', border: '1px solid #00f5ff',
            color: '#00f5ff', padding: '6px 10px', borderRadius: 4, cursor: 'pointer',
            fontFamily: 'Orbitron', fontSize: 16
          }}
        >
          📸
        </button>
        <button
          onClick={handleMathMode}
          style={{
            background: 'rgba(0, 245, 255, 0.1)', border: '1px solid #00f5ff',
            color: '#00f5ff', padding: '6px 12px', borderRadius: 4, cursor: 'pointer',
            fontFamily: 'Share Tech Mono', fontSize: 18, fontWeight: 'bold'
          }}
        >
          ∫
        </button>
      </div>
      {toast && (
        <div style={{
          position: 'absolute', top: 60, right: 12, zIndex: 101, background: '#00ff88',
          color: '#000', padding: '6px 12px', fontFamily: 'Orbitron', fontSize: 12,
          fontWeight: 'bold', borderRadius: 4, boxShadow: '0 0 10px #00ff88'
        }}>
          SNAPSHOT SAVED ✓
        </div>
      )}
    </>
  )
}

export function FactCard({ level, fact, onContinue }) {
  return (
    <div className={styles.overlay} style={{ backgroundColor: '#000814' }}>
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: 40, textAlign: 'center', maxWidth: 600
      }}>
        <h1 style={{ fontFamily: 'Orbitron', fontSize: 32, color: '#00ff88', margin: '0 0 40px 0', textShadow: '0 0 15px #00ff88' }}>
          LEVEL {level} COMPLETE ✓
        </h1>
        
        <h2 style={{ fontFamily: 'Orbitron', fontSize: 20, color: '#00f5ff', margin: '0 0 20px 0' }}>
          💡 DID YOU KNOW?
        </h2>
        
        <p style={{ fontFamily: 'Share Tech Mono', fontSize: 18, color: '#fff', lineHeight: 1.6, marginBottom: 50, padding: 20, borderLeft: '4px solid #ff6b35', background: 'rgba(255,255,255,0.05)' }}>
          "{fact}"
        </p>

        <button 
          onClick={onContinue}
          style={{
            background: 'transparent', border: '2px solid #00f5ff', color: '#00f5ff',
            padding: '12px 30px', fontSize: 18, fontFamily: 'Orbitron', cursor: 'pointer',
            textShadow: '0 0 8px #00f5ff', boxShadow: '0 0 15px rgba(0, 245, 255, 0.3)'
          }}
        >
          CONTINUE →
        </button>
      </div>
    </div>
  )
}

export function AsteroidPopup({ data, onResume }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!canvasRef.current || !data) return
    const ctx = canvasRef.current.getContext('2d')
    const cw = canvasRef.current.width
    const ch = canvasRef.current.height
    
    ctx.clearRect(0, 0, cw, ch)
    
    // Draw background grid
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.1)'
    ctx.lineWidth = 1
    for(let i=0; i<cw; i+=20) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, ch); ctx.stroke(); }
    for(let i=0; i<ch; i+=20) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(cw, i); ctx.stroke(); }
    
    const path = data.getFullPath()
    if (!path || path.length === 0) return

    // Draw full trajectory
    ctx.beginPath()
    ctx.strokeStyle = '#00f5ff'
    ctx.lineWidth = 0.5
    ctx.shadowBlur = 4
    ctx.shadowColor = '#00f5ff'

    // normalize path to fit canvas
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    path.forEach(p => {
      if(p.x < minX) minX = p.x; if(p.x > maxX) maxX = p.x;
      if(p.y < minY) minY = p.y; if(p.y > maxY) maxY = p.y;
    })
    const rangeX = (Math.max(Math.abs(minX), Math.abs(maxX)) || 1) * 1.5
    const rangeY = (Math.max(Math.abs(minY), Math.abs(maxY)) || 1) * 1.5

    let drawnPts = 0
    const totalPts = path.length

    const drawFrame = () => {
      const p = path[drawnPts]
      const scrX = cw/2 + (p.x / rangeX) * (cw/2 - 20)
      const scrY = ch/2 + (p.y / rangeY) * (ch/2 - 20)

      if (drawnPts === 0) ctx.moveTo(scrX, scrY)
      else ctx.lineTo(scrX, scrY)

      ctx.stroke()

      drawnPts++
      if (drawnPts < totalPts) {
        requestAnimationFrame(drawFrame)
      }
    }
    
    drawFrame()
  }, [data])

  if (!data) return null

  return (
    <div className={styles.overlay} style={{ background: 'rgba(0, 4, 10, 0.95)' }}>
      <div style={{
        border: '2px solid #00f5ff', padding: 24, maxWidth: 500, width: '90%',
        boxShadow: '0 0 30px rgba(0, 245, 255, 0.2), inset 0 0 20px rgba(0, 0, 0, 0.8)',
        background: '#000'
      }}>
        <h3 style={{ fontFamily: 'Orbitron', color: '#ff6b35', marginTop: 0, textAlign: 'center', fontSize: 18 }}>
          ASTEROID ODE PREDICTION
        </h3>
        
        {/* Section 1: Equations */}
        <div style={{ margin: '20px 0', padding: 12, background: 'rgba(0, 245, 255, 0.05)', borderLeft: '3px solid #00f5ff' }}>
          <div style={{ fontFamily: 'Share Tech Mono', color: '#00f5ff', fontSize: 14, marginBottom: 8 }}>
            d²x/dt² = -{data.alpha.toFixed(1)}x - {data.beta.toFixed(3)}(dx/dt) + {data.A.toFixed(1)}cos({data.omega1.toFixed(2)}t)
          </div>
          <div style={{ fontFamily: 'Share Tech Mono', color: '#ff8844', fontSize: 14 }}>
            d²y/dt² = -{data.delta.toFixed(1)}y - {data.beta.toFixed(3)}(dy/dt) + {data.B.toFixed(1)}sin({data.omega2.toFixed(2)}t)
          </div>
        </div>

        {/* Section 2: Path Curve */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', margin: '20px 0' }}>
          <div style={{ fontFamily: 'Orbitron', fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 8 }}>
            2D LISSAJOUS TRAJECTORY
          </div>
          <canvas ref={canvasRef} width={280} height={200} style={{ background: '#000814', border: '1px solid rgba(0, 245, 255, 0.2)' }} />
        </div>

        {/* Section 4: Classification */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontFamily: 'Orbitron', fontSize: 16, color: '#00ff88', marginBottom: 6 }}>
            {data.dampingType.toUpperCase()}
          </div>
          <div style={{ fontFamily: 'Share Tech Mono', fontSize: 13, color: '#aaa' }}>
            This asteroid wobbles moderately with light damping. Its path never repeats.
          </div>
        </div>

        <button 
          onClick={onResume}
          style={{
            width: '100%', background: '#00f5ff', color: '#000', border: 'none',
            padding: 12, fontSize: 16, fontFamily: 'Orbitron', fontWeight: 'bold',
            cursor: 'pointer', boxShadow: '0 0 15px #00f5ff'
          }}
        >
          RESUME ▶
        </button>
      </div>
    </div>
  )
}
