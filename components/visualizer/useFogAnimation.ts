'use client'

// 映像モード: Canvas + requestAnimationFrame による粒子アニメーション制御
// - 開始/停止 API、現在行のハイライト index、再生中フラグを返す
// - style/density/speed の変更は再生中も即時反映（ref 経由で stale 参照を避ける）

import { useEffect, useRef, useState, type RefObject } from 'react'
import {
  DENSITY_MUL, GHOST_ALPHA, MAX_PARTICLES, PARTICLES_PER_FRAME_BASE,
  SEC_PER_LINE_BASE, SPEED_MUL,
  drawParticle, spawnParticle, updateParticle,
  type Particle, type VizDensity, type VizSpeed, type VizStyle,
} from '@/lib/viz/particles'

interface Params {
  canvasRef: RefObject<HTMLCanvasElement | null>
  lines: string[]
  style: VizStyle
  density: VizDensity
  speed: VizSpeed
}

export interface UseFogAnimationResult {
  playing: boolean
  activeLine: number
  start: () => Promise<void>
  stop: () => void
}

export function useFogAnimation({ canvasRef, lines, style, density, speed }: Params): UseFogAnimationResult {
  const [playing, setPlaying]       = useState(false)
  const [activeLine, setActiveLine] = useState(-1)

  const rafRef       = useRef<number | null>(null)
  const startedAtRef = useRef<number>(0)
  const particlesRef = useRef<Particle[]>([])
  // tick 内で stale 参照を避けるため ref に同期
  const styleRef    = useRef(style)
  const densityRef  = useRef(density)
  const speedRef    = useRef(speed)
  const linesRef    = useRef(lines)
  useEffect(() => { styleRef.current = style }, [style])
  useEffect(() => { densityRef.current = density }, [density])
  useEffect(() => { speedRef.current = speed }, [speed])
  useEffect(() => { linesRef.current = lines }, [lines])

  const stop = () => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null
    setPlaying(false)
    setActiveLine(-1)
    particlesRef.current = []
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height)
  }

  // unmount で停止
  useEffect(() => {
    return () => stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const start = async () => {
    const curLines = linesRef.current
    if (!curLines.length || !canvasRef.current) return
    // ボタン状態を先行で切替（フォント待ちで応答遅延しても無反応に見えないように）
    setPlaying(true)

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) { setPlaying(false); return }

    // フォント読み込み完了を待つ。Canvas fillText は読み込み前だと fallback されるため
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      try { await document.fonts.ready } catch {}
    }

    // 高 DPI 対応
    const dpr = window.devicePixelRatio || 1
    const cssW = canvas.clientWidth
    const cssH = canvas.clientHeight
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width  = cssW * dpr
      canvas.height = cssH * dpr
      ctx.scale(dpr, dpr)
    }

    startedAtRef.current = performance.now()
    particlesRef.current = []

    const w = cssW
    const h = cssH

    const tick = (now: number) => {
      const elapsed = (now - startedAtRef.current) / 1000
      // 速度変更で totalDuration が伸縮するため、tick 内でも再計算（state 変更時は停止せず追随）
      const curSpeed = speedRef.current
      const curStyle = styleRef.current
      const curDensity = densityRef.current
      const linesNow = linesRef.current
      const sec = SEC_PER_LINE_BASE * SPEED_MUL[curSpeed]
      const total = linesNow.length * sec
      if (elapsed >= total) {
        stop()
        return
      }
      const lineIdx = Math.min(linesNow.length - 1, Math.floor(elapsed / sec))
      const lineProgress = (elapsed % sec) / sec  // 0..1
      setActiveLine(lineIdx)

      // 行ごとに色相シフト (寒色レンジ)
      const baseHue = 200 + (lineIdx * 28) % 160 - 80

      // 残像
      ctx.fillStyle = `rgba(10, 10, 12, ${GHOST_ALPHA})`
      ctx.fillRect(0, 0, w, h)

      // 行頭バースト + 通常 spawn
      const burst = lineProgress < 0.15 ? Math.floor((1 - lineProgress / 0.15) * 8) : 0
      const spawnCount = Math.round((PARTICLES_PER_FRAME_BASE + burst) * DENSITY_MUL[curDensity])
      const currentLine = linesNow[lineIdx] ?? ''

      for (let i = 0; i < spawnCount && particlesRef.current.length < MAX_PARTICLES; i++) {
        particlesRef.current.push(spawnParticle(curStyle, w, h, baseHue, currentLine))
      }

      // 粒子更新 + 描画
      ctx.globalCompositeOperation = curStyle === 'chars' ? 'source-over' : 'lighter'
      const survivors: Particle[] = []
      const t = elapsed
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      for (const p of particlesRef.current) {
        updateParticle(p, curStyle, t)
        if (p.life > 0 && p.y > -30 && p.y < h + 30) {
          drawParticle(ctx, p, curStyle)
          survivors.push(p)
        }
      }
      particlesRef.current = survivors
      ctx.globalCompositeOperation = 'source-over'

      // 中央に歌詞 (chars モードでは粒子自体が文字なので非表示)
      if (curStyle !== 'chars') {
        const fadeIn  = Math.min(1, lineProgress / 0.18)
        const fadeOut = lineProgress > 0.78 ? 1 - (lineProgress - 0.78) / 0.22 : 1
        const textAlpha = Math.max(0, Math.min(1, fadeIn * fadeOut))
        ctx.font = "300 22px 'Noto Serif JP', 'Hiragino Mincho ProN', serif"
        ctx.fillStyle = `rgba(232, 232, 232, ${textAlpha})`
        ctx.fillText(currentLine, w / 2, h / 2)
      }

      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }

  return { playing, activeLine, start, stop }
}
