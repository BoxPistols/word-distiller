// Composer 周辺で共有する CSS-in-JS スタイル

import type { CSSProperties } from 'react'

export const sec: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 14 }
export const lbl: CSSProperties = { fontSize: 12, letterSpacing: '.4em', color: 'var(--dim)', fontFamily: 'var(--mono)' }
export const pickRow: CSSProperties = { display: 'flex', gap: 12, flexWrap: 'wrap' }
export const selectStyle: CSSProperties = {
  flex: 1, minWidth: 220, background: 'var(--glass)', color: 'var(--bright)',
  border: '1px solid var(--border)', padding: '10px 12px', fontFamily: 'var(--mono)',
  fontSize: 12, letterSpacing: '.1em', outline: 'none', cursor: 'pointer',
}
export const preview: CSSProperties = {
  background: 'var(--glass)', border: '1px solid var(--border)',
  padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 4,
  fontFamily: 'var(--serif)', fontSize: 14, lineHeight: 1.9, color: 'rgba(255,255,255,.75)',
  letterSpacing: '.06em',
}
export const previewLine: CSSProperties = {}
export const actions: CSSProperties = { display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }
export const genBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.4em',
  color: '#0a0a0a', background: 'var(--acc)',
  borderTopWidth: 0, borderRightWidth: 0, borderLeftWidth: 0, borderBottomWidth: 0,
  borderStyle: 'solid', padding: '11px 24px', cursor: 'pointer',
}
export const playBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.4em',
  color: 'var(--bright)', background: 'transparent',
  borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--acc)',
  padding: '10px 24px', cursor: 'pointer',
}
export const stopBtn: CSSProperties = { ...playBtn, color: '#0a0a0a', background: 'var(--acc)' }
export const modelNote: CSSProperties = { fontSize: 12, color: 'rgba(255,255,255,.3)', fontFamily: 'var(--mono)', letterSpacing: '.15em' }
export const errStyle: CSSProperties = { fontSize: 12, color: 'var(--rej)', fontFamily: 'var(--mono)', letterSpacing: '.1em' }
export const meloBox: CSSProperties = {
  background: 'var(--glass)', border: '1px solid var(--border)',
  padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12,
}
export const meloMeta: CSSProperties = {
  display: 'flex', gap: 18, fontFamily: 'var(--mono)', fontSize: 12,
  letterSpacing: '.2em', color: 'rgba(255,255,255,.55)',
}
export const noteGrid: CSSProperties = {
  display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(64px, 1fr))', gap: 6,
}
export const noteCell: CSSProperties = {
  borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--border)',
  padding: '8px 6px', display: 'flex', flexDirection: 'column', gap: 4,
  alignItems: 'center', textAlign: 'center', transition: 'all .12s',
}
export const noteCellActive: CSSProperties = {
  borderColor: 'var(--acc)',
  background: 'rgba(126,182,232,0.12)',
  transform: 'translateY(-1px)',
}
export const notePitch: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.1em', color: 'var(--bright)',
}
export const noteLyric: CSSProperties = {
  fontFamily: 'var(--serif)', fontSize: 12, color: 'rgba(255,255,255,.6)', minHeight: 12,
}
export const moraNormal: CSSProperties = {
  display: 'inline-block', padding: '0 1px', transition: 'all .12s',
}
export const moraActive: CSSProperties = {
  display: 'inline-block', padding: '0 1px',
  color: 'var(--acc)', textShadow: '0 0 12px var(--acc-dim)',
  transform: 'translateY(-1px)', transition: 'all .12s',
}
export const settingsRow: CSSProperties = {
  display: 'flex', gap: 18, flexWrap: 'wrap', alignItems: 'center',
}
export const settingLbl: CSSProperties = {
  display: 'flex', alignItems: 'center', gap: 8,
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em', color: 'var(--dim)',
}
export const settingSel: CSSProperties = {
  background: 'var(--glass)', color: 'var(--bright)',
  borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--border)',
  padding: '6px 10px', fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.1em',
  outline: 'none', cursor: 'pointer',
}
export const rangeSel: CSSProperties = { width: 100, accentColor: 'var(--acc)' }
export const rangeVal: CSSProperties = {
  fontFamily: 'var(--serif)', fontSize: 12, color: 'var(--bright)',
  minWidth: 48, letterSpacing: '.05em',
}
export const clearBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.15em',
  color: 'var(--rej)', background: 'transparent',
  borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--rej-b)',
  padding: '4px 10px', cursor: 'pointer',
}
