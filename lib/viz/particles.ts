// 映像モードで使う粒子のスタイル別 spawn / update / draw 純粋関数群
// Canvas に対する副作用 (drawParticle) と raf ループの構造は呼び出し側 hook 側に置く

export interface Particle {
  x: number; y: number
  vx: number; vy: number
  life: number     // 0..1 (1 = newly born)
  hue: number
  size: number
  char?: string    // 文字粒子モードのみ使用
}

export type VizStyle = 'mist' | 'rain' | 'snow' | 'chars'
export type VizDensity = 'low' | 'normal' | 'high'
export type VizSpeed = 'slow' | 'normal' | 'fast'

export const STYLE_LABELS: Record<VizStyle, string> = { mist: '朝霧', rain: '雨', snow: '雪', chars: '文字' }
export const DENSITY_LABELS: Record<VizDensity, string> = { low: '疎', normal: '中', high: '密' }
export const SPEED_LABELS: Record<VizSpeed, string> = { slow: '遅', normal: '中', fast: '速' }

export const SEC_PER_LINE_BASE = 3.6
export const SPEED_MUL: Record<VizSpeed, number> = { slow: 2.0, normal: 1.0, fast: 0.55 }
export const DENSITY_MUL: Record<VizDensity, number> = { low: 0.5, normal: 1.0, high: 2.0 }
export const PARTICLES_PER_FRAME_BASE = 6
export const MAX_PARTICLES = 800
export const GHOST_ALPHA = 0.18         // 前フレーム残像の濃さ

export function spawnParticle(style: VizStyle, w: number, h: number, baseHue: number, line: string): Particle {
  switch (style) {
    case 'rain': {
      // 上から細い線が斜めに降る
      return {
        x: Math.random() * (w + 80) - 40,
        y: -20,
        vx: 0.5 + Math.random() * 0.4,
        vy: 6 + Math.random() * 4,
        life: 1,
        hue: baseHue,
        size: 1 + Math.random() * 0.6,
      }
    }
    case 'snow': {
      // 上から白い粒がゆっくり
      return {
        x: Math.random() * w,
        y: -10,
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.4 + Math.random() * 0.6,
        life: 1,
        hue: 210,
        size: 1.4 + Math.random() * 2.2,
      }
    }
    case 'chars': {
      // 歌詞の 1 文字を抽出して落とす
      const chars = [...line].filter(c => !/\s/.test(c))
      const ch = chars[Math.floor(Math.random() * Math.max(1, chars.length))] || '・'
      return {
        x: Math.random() * w,
        y: h + 20,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -(0.6 + Math.random() * 1.0),
        life: 1,
        hue: baseHue,
        size: 14 + Math.random() * 12,
        char: ch,
      }
    }
    case 'mist':
    default: {
      // 朝霧 — 下から上、揺らぎ
      return {
        x: Math.random() * w,
        y: h - 8 + Math.random() * 12,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -(0.4 + Math.random() * 0.9),
        life: 1,
        hue: baseHue + (Math.random() - 0.5) * 30,
        size: 1 + Math.random() * 2.4,
      }
    }
  }
}

export function updateParticle(p: Particle, style: VizStyle, t: number) {
  switch (style) {
    case 'rain':
      p.x += p.vx
      p.y += p.vy
      p.life -= 0.02
      break
    case 'snow':
      p.x += p.vx + Math.sin(t * 1.2 + p.y * 0.04) * 0.4
      p.y += p.vy
      p.life -= 0.004
      break
    case 'chars':
      p.x += p.vx + Math.sin(t * 0.5 + p.y * 0.01) * 0.3
      p.y += p.vy
      p.vy *= 0.999
      p.life -= 0.0045
      break
    case 'mist':
    default:
      p.x += p.vx + Math.sin(t * 0.7 + p.y * 0.02) * 0.18
      p.y += p.vy
      p.vy *= 0.998
      p.life -= 0.0055
      break
  }
}

export function drawParticle(ctx: CanvasRenderingContext2D, p: Particle, style: VizStyle) {
  const alpha = Math.max(0, p.life)
  switch (style) {
    case 'rain': {
      ctx.strokeStyle = `hsla(${p.hue}, 30%, 70%, ${alpha * 0.6})`
      ctx.lineWidth = p.size
      ctx.beginPath()
      ctx.moveTo(p.x, p.y)
      ctx.lineTo(p.x - 4, p.y - 12)
      ctx.stroke()
      break
    }
    case 'snow': {
      ctx.fillStyle = `hsla(${p.hue}, 20%, 92%, ${alpha * 0.7})`
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
      break
    }
    case 'chars': {
      ctx.font = `${Math.round(p.size)}px 'Noto Serif JP', 'Hiragino Mincho ProN', serif`
      ctx.fillStyle = `hsla(${p.hue}, 50%, 80%, ${alpha * 0.85})`
      ctx.fillText(p.char ?? '', p.x, p.y)
      break
    }
    case 'mist':
    default: {
      ctx.fillStyle = `hsla(${p.hue}, 70%, 70%, ${alpha * 0.55})`
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fill()
      break
    }
  }
}
