// Anthology / PoemArticle で共有する CSS-in-JS

import type { CSSProperties } from 'react'

export const wrap: CSSProperties = { borderTop: '1px solid var(--border)', paddingTop: 44, display: 'flex', flexDirection: 'column', gap: 14 }
export const hdr: CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }
export const lbl: CSSProperties = { fontSize: 12, letterSpacing: '.4em', color: 'var(--dim)', fontFamily: 'var(--mono)' }
export const stat: CSSProperties = { fontSize: 12, color: 'rgba(255,255,255,.35)', fontFamily: 'var(--mono)', letterSpacing: '.2em' }
export const tabs: CSSProperties = { display: 'flex', borderLeft: '1px solid var(--border)', flexWrap: 'wrap' }
export const tabBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  background: 'transparent',
  borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 0,
  borderStyle: 'solid', borderColor: 'var(--border)',
  color: 'var(--dim)', padding: '6px 18px', cursor: 'pointer', transition: 'all .15s' }
export const tabActive: CSSProperties = { color: 'var(--acc)', borderColor: 'rgba(126,182,232,.35)', background: 'rgba(126,182,232,.05)' }

export const readArea: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 12,
  background: 'rgba(0,0,0,.18)', border: '1px solid var(--border)', padding: '32px 36px',
  maxHeight: 700, overflowY: 'auto' }
export const empty: CSSProperties = { fontSize: 12, color: 'rgba(255,255,255,.18)', fontFamily: 'var(--mono)', letterSpacing: '.2em', padding: '12px 0' }

export const articleStyle: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 18,
  paddingBottom: 8, transition: 'background .3s' }
export const articlePlaying: CSSProperties = { background: 'rgba(126,182,232,.06)',
  outline: '1px solid rgba(126,182,232,.3)', outlineOffset: 8 }
export const poemHeader: CSSProperties = { display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap' }
export const poemTitle: CSSProperties = { fontSize: 20, fontWeight: 300, color: 'var(--bright)',
  letterSpacing: '.12em', fontFamily: 'var(--serif)', margin: 0 }
export const poemStatus: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: 'rgba(126,182,232,.7)', border: '1px solid rgba(126,182,232,.3)', padding: '2px 8px' }
export const poemSection: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8,
  paddingLeft: 8, borderLeft: '1px solid rgba(126,182,232,.2)' }
export const sectionHeading: CSSProperties = { fontSize: 12, fontWeight: 400, letterSpacing: '.3em',
  color: 'var(--acc)', fontFamily: 'var(--mono)', margin: 0 }
export const linesView: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4 }
export const lineView: CSSProperties = { fontSize: 16, fontFamily: 'var(--serif)', fontWeight: 300,
  lineHeight: 1.95, letterSpacing: '.08em', color: 'var(--bright)' }
export const divider: CSSProperties = { height: 1, background: 'rgba(255,255,255,.08)', margin: '24px 0' }

export const ctrlRow: CSSProperties = { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }
export const ctrlLbl: CSSProperties = { fontSize: 12, letterSpacing: '.3em', color: 'var(--dim)',
  fontFamily: 'var(--mono)', minWidth: 56 }
export const exportBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  background: 'transparent', border: '1px solid var(--border)', color: 'var(--dim)',
  padding: '5px 14px', cursor: 'pointer' }
export const speakSel: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.15em',
  background: 'transparent', color: 'var(--dim)',
  border: '1px solid var(--border)', padding: '5px 8px', cursor: 'pointer', outline: 'none' }
export const speakBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none',
  padding: '6px 16px', cursor: 'pointer' }
export const speakStopBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: 'var(--rej)', background: 'transparent',
  border: '1px solid rgba(220,90,90,.4)', padding: '5px 16px', cursor: 'pointer' }
export const errStyle: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.1em',
  color: 'var(--rej)', padding: '4px 0' }
export const progressStyle: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.15em',
  color: 'rgba(255,255,255,.45)', marginLeft: 4 }
export const vvInput: CSSProperties = { flex: 1, minWidth: 220, background: 'var(--glass)',
  border: '1px solid var(--border)', color: 'var(--mid)',
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.05em',
  padding: '6px 10px', outline: 'none' }
export const vvHint: CSSProperties = { fontSize: 12, fontFamily: 'var(--mono)',
  letterSpacing: '.1em', color: 'rgba(255,255,255,.3)' }
