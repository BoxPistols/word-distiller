// RandomWord 用 CSS-in-JS

import type { CSSProperties } from 'react'

export const sec: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 14 }
export const lbl: CSSProperties = { fontSize: 12, letterSpacing: '.4em', color: 'var(--dim)', fontFamily: 'var(--mono)' }
export const field: CSSProperties = {
  background: 'var(--glass)',
  border: '1px solid var(--border)',
  padding: '22px 20px',
  minHeight: 180,
  fontFamily: 'var(--serif)',
  fontWeight: 300,
  fontSize: 18,
  lineHeight: 2.1,
  letterSpacing: '.18em',
  color: 'var(--bright)',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0 22px',
  alignContent: 'flex-start',
}
export const empty: CSSProperties = {
  color: 'rgba(255,255,255,.18)', fontFamily: 'var(--mono)', fontSize: 13, letterSpacing: '.3em',
}
// 新しい語ほど明るく、古いほど消えていく
export const wordStyle = (i: number, total: number): CSSProperties => {
  const t = total <= 1 ? 1 : 1 - i / (total - 1)
  const opacity = 0.15 + t * 0.85
  return { opacity, transition: 'opacity .8s ease' }
}
export const btnRow: CSSProperties = { display: 'flex', alignItems: 'center', gap: 14 }
export const ctrlRow: CSSProperties = { display: 'flex', alignItems: 'center', gap: 14 }
export const ctrlLbl: CSSProperties = {
  fontSize: 12, letterSpacing: '.3em', color: 'var(--dim)',
  fontFamily: 'var(--mono)', whiteSpace: 'nowrap', minWidth: 56,
}
export const ctrlDesc: CSSProperties = {
  fontSize: 12, letterSpacing: '.15em', color: 'rgba(255,255,255,.4)',
  fontFamily: 'var(--mono)', minWidth: 72,
}
export const playBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.4em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none', padding: '11px 28px', cursor: 'pointer',
}
export const stopBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.4em',
  color: 'var(--bright)', background: 'transparent',
  border: '1px solid var(--border)', padding: '10px 27px', cursor: 'pointer',
}
export const clearBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: 'rgba(255,255,255,.4)', background: 'transparent',
  border: '1px solid var(--border)', padding: '9px 20px', cursor: 'pointer',
}
export const copyBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: 'var(--bright)', background: 'transparent',
  border: '1px solid var(--acc)', padding: '9px 20px', cursor: 'pointer',
}
export const sendBtn: CSSProperties = {
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none',
  padding: '10px 20px', cursor: 'pointer',
}
export const poolHead: CSSProperties = {
  display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
  marginTop: 18, paddingTop: 18, borderTop: '1px solid var(--border)',
}
export const poolCount: CSSProperties = {
  fontSize: 12, letterSpacing: '.2em', color: 'rgba(255,255,255,.3)', fontFamily: 'var(--mono)',
}
export const poolField: CSSProperties = {
  background: 'transparent',
  border: '1px solid var(--border)',
  padding: '14px 16px',
  minHeight: 80,
  maxHeight: 240,
  overflowY: 'auto',
  fontFamily: 'var(--serif)',
  fontWeight: 300,
  fontSize: 14,
  lineHeight: 2,
  letterSpacing: '.12em',
  color: 'rgba(255,255,255,.6)',
  display: 'flex',
  flexWrap: 'wrap',
  gap: '0 16px',
  alignContent: 'flex-start',
}
