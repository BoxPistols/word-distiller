// Visualizer / VizControls で共有する CSS-in-JS スタイル

import type { CSSProperties } from 'react'

export const sec: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 14 }
export const lbl: CSSProperties = { fontSize: 12, letterSpacing: '.4em', color: 'var(--dim)', fontFamily: 'var(--mono)' }
export const pickRow: CSSProperties = { display: 'flex', gap: 12, flexWrap: 'wrap' }
export const selectStyle: CSSProperties = {
  flex: 1, minWidth: 220, background: 'var(--glass)', color: 'var(--bright)',
  border: '1px solid var(--border)', padding: '10px 12px', fontFamily: 'var(--mono)',
  fontSize: 12, letterSpacing: '.1em', outline: 'none', cursor: 'pointer',
}
export const canvasWrap: CSSProperties = {
  position: 'relative', width: '100%', aspectRatio: '16 / 9',
  background: '#0a0a0c', borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--border)',
  overflow: 'hidden',
}
export const canvasStyle: CSSProperties = { width: '100%', height: '100%', display: 'block' }
export const overlayHint: CSSProperties = {
  position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: 'rgba(255,255,255,.35)', pointerEvents: 'none',
}
export const actions: CSSProperties = { display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }
export const playBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.4em',
  color: '#0a0a0a', background: 'var(--acc)',
  borderTopWidth: 0, borderRightWidth: 0, borderLeftWidth: 0, borderBottomWidth: 0,
  borderStyle: 'solid',
  borderTopColor: 'transparent', borderRightColor: 'transparent',
  borderLeftColor: 'transparent', borderBottomColor: 'transparent',
  padding: '11px 28px', cursor: 'pointer',
}
export const stopBtn: CSSProperties = {
  ...playBtn, color: 'var(--bright)', background: 'transparent',
  // toggle 時の shorthand/longhand 混在警告を避けるため 4 辺すべて longhand で再指定
  borderTopWidth: 1, borderRightWidth: 1, borderLeftWidth: 1, borderBottomWidth: 1,
  borderTopColor: 'var(--acc)', borderRightColor: 'var(--acc)',
  borderLeftColor: 'var(--acc)', borderBottomColor: 'var(--acc)',
}
export const progress: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  color: 'rgba(255,255,255,.5)',
}
export const ctrlRow: CSSProperties = {
  display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center',
}
export const ctrlGroup: CSSProperties = { display: 'flex', alignItems: 'center', gap: 6 }
export const ctrlLbl: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  color: 'var(--dim)', marginRight: 4,
}
export const optBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.15em',
  color: 'var(--mid)', background: 'transparent',
  borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--border)',
  padding: '6px 12px', cursor: 'pointer', minWidth: 44,
}
export const optBtnOn: CSSProperties = {
  color: 'var(--bright)', borderColor: 'var(--acc)',
  background: 'rgba(126,182,232,0.12)',
}
