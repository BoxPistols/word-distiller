// Corpus / CorpusItemRow / CorpusEditRow で共有する CSS-in-JS

import type { CSSProperties } from 'react'

export const wrap: CSSProperties = { borderTop: '1px solid var(--border)', paddingTop: 44, display: 'flex', flexDirection: 'column', gap: 14 }
export const hdr: CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }
export const lbl: CSSProperties = { fontSize: 12, letterSpacing: '.4em', color: 'var(--dim)', fontFamily: 'var(--mono)' }
export const stat: CSSProperties = { fontSize: 12, color: 'rgba(255,255,255,.35)', fontFamily: 'var(--mono)', letterSpacing: '.2em' }
export const tabs: CSSProperties = { display: 'flex', borderLeft: '1px solid var(--border)' }
export const tabBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  background: 'transparent',
  borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 0,
  borderStyle: 'solid', borderColor: 'var(--border)',
  color: 'var(--dim)', padding: '6px 18px', cursor: 'pointer', transition: 'all .15s' }
export const tabActive: CSSProperties = { color: 'var(--acc)', borderColor: 'rgba(126,182,232,.35)', background: 'rgba(126,182,232,.05)' }
export const list: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 1 }
export const row: CSSProperties = { background: 'var(--glass)',
  borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--border)',
  padding: '13px 15px', display: 'flex', gap: 12, alignItems: 'flex-start' }
export const rowRej: CSSProperties = { borderColor: 'rgba(220,90,90,.15)' }
export const rowDup: CSSProperties = { borderColor: 'rgba(140,220,200,.4)', background: 'rgba(140,220,200,.04)' }
export const dupBadge: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: '#0a0a0a', background: 'rgba(140,220,200,.85)',
  padding: '1px 8px', borderRadius: 0 }
export const usedBadge: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  color: 'var(--acc)', background: 'transparent',
  border: '1px solid rgba(126,182,232,.5)', padding: '0 7px' }

export const mergeBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  background: 'transparent', border: '1px solid var(--acc)', color: 'var(--acc)',
  padding: '4px 14px', cursor: 'pointer' }
export const mergeBar: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10,
  padding: '10px 12px', background: 'rgba(126,182,232,.06)',
  border: '1px solid rgba(126,182,232,.35)', flexWrap: 'wrap' }
export const mergeBarLbl: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: 'var(--acc)' }
export const mergeMiniBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  background: 'transparent', border: '1px solid var(--border)', color: 'var(--dim)',
  padding: '3px 10px', cursor: 'pointer' }
export const mergeOpt: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.15em',
  color: 'var(--dim)', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }
export const mergeGoBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none',
  padding: '6px 18px', cursor: 'pointer' }
export const mergeCancelBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: 'rgba(255,255,255,.4)', background: 'transparent',
  border: '1px solid var(--border)', padding: '5px 14px', cursor: 'pointer' }
export const mergeCheck: CSSProperties = { width: 16, height: 16, accentColor: 'var(--acc)',
  cursor: 'pointer', flexShrink: 0, marginTop: 2 }
export const rowSelected: CSSProperties = { borderColor: 'rgba(126,182,232,.55)',
  background: 'rgba(126,182,232,.06)' }
export const body: CSSProperties = { flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }
export const txt: CSSProperties = { fontSize: 13, lineHeight: 1.9, color: 'var(--mid)', letterSpacing: '.06em', whiteSpace: 'pre-wrap' }
export const meta: CSSProperties = { display: 'flex', gap: 8, alignItems: 'baseline', flexWrap: 'wrap' }
export const reason: CSSProperties = { fontSize: 12, color: 'var(--dim)', fontStyle: 'italic' }
export const tagWrap: CSSProperties = { display: 'flex', gap: 3, flexWrap: 'wrap' }
export const tag: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, color: 'rgba(255,255,255,.3)',
  border: '1px solid var(--border)', padding: '1px 6px' }
export const actions: CSSProperties = { display: 'flex', gap: 4, flexShrink: 0, alignItems: 'flex-start' }
export const editBtn: CSSProperties = { background: 'transparent', border: '1px solid var(--border)',
  color: 'rgba(255,255,255,.4)', fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  padding: '3px 9px', cursor: 'pointer' }
export const rmBtn: CSSProperties = { background: 'transparent', border: 'none', color: 'rgba(255,255,255,.2)',
  cursor: 'pointer', fontSize: 14, padding: 2 }
export const empty: CSSProperties = { fontSize: 12, color: 'rgba(255,255,255,.12)', fontFamily: 'var(--mono)', letterSpacing: '.2em', padding: '18px 0' }
export const botRow: CSSProperties = { display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }
export const tbtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: 'var(--dim)', background: 'transparent', border: '1px solid var(--border)',
  padding: '7px 18px', cursor: 'pointer', transition: 'all .2s' }

export const editWrap: CSSProperties = { background: 'var(--glass)', border: '1px solid var(--acc-dim, rgba(126,182,232,.35))',
  padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 12 }
export const editTa: CSSProperties = { width: '100%', background: 'transparent', border: '1px solid var(--border)',
  color: 'var(--bright)', fontFamily: 'var(--serif)', fontWeight: 300, fontSize: 14, lineHeight: 1.9,
  padding: '10px 12px', resize: 'vertical', outline: 'none', letterSpacing: '.06em' }
export const editRow: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }
export const editLbl: CSSProperties = { fontSize: 12, letterSpacing: '.3em', color: 'var(--dim)',
  fontFamily: 'var(--mono)', minWidth: 36 }
export const editIn: CSSProperties = { flex: 1, minWidth: 180, background: 'transparent', border: '1px solid var(--border)',
  color: 'var(--bright)', fontFamily: 'var(--serif)', fontSize: 12, padding: '6px 10px', outline: 'none' }
export const verdictBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  background: 'transparent', border: '1px solid var(--border)', color: 'rgba(255,255,255,.4)',
  padding: '5px 14px', cursor: 'pointer' }
export const verdictAcc: CSSProperties = { color: 'var(--acc)', borderColor: 'rgba(126,182,232,.45)', background: 'rgba(126,182,232,.06)' }
export const verdictRej: CSSProperties = { color: 'var(--rej)', borderColor: 'rgba(220,90,90,.45)', background: 'rgba(220,90,90,.06)' }
export const chipWrap: CSSProperties = { display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 6 }
export const chip: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  color: 'rgba(255,255,255,.4)', background: 'transparent',
  border: '1px solid var(--border)', padding: '3px 9px', cursor: 'pointer' }
export const chipOn: CSSProperties = { color: 'var(--acc)', borderColor: 'rgba(126,182,232,.45)', background: 'rgba(126,182,232,.06)' }
export const editBtnRow: CSSProperties = { display: 'flex', gap: 10, marginTop: 4 }
export const saveBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none', padding: '7px 20px', cursor: 'pointer' }
export const cancelBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: 'rgba(255,255,255,.4)', background: 'transparent',
  border: '1px solid var(--border)', padding: '6px 20px', cursor: 'pointer' }
