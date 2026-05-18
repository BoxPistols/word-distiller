// Poems / PoemEditor / SectionBlock / AddSectionRow で共有する CSS-in-JS スタイル

import type { CSSProperties } from 'react'

export const wrap: CSSProperties = { borderTop: '1px solid var(--border)', paddingTop: 44, display: 'flex', flexDirection: 'column', gap: 14 }
export const hdr: CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 8 }
export const lbl: CSSProperties = { fontSize: 12, letterSpacing: '.4em', color: 'var(--dim)', fontFamily: 'var(--mono)' }
export const stat: CSSProperties = { fontSize: 12, color: 'rgba(255,255,255,.35)', fontFamily: 'var(--mono)', letterSpacing: '.2em' }
export const tabs: CSSProperties = { display: 'flex', gap: 0, borderLeft: '1px solid var(--border)', flexWrap: 'wrap' }
export const tabBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  background: 'transparent',
  borderTopWidth: 1, borderRightWidth: 1, borderBottomWidth: 1, borderLeftWidth: 0,
  borderStyle: 'solid', borderColor: 'var(--border)',
  color: 'var(--dim)', padding: '6px 18px', cursor: 'pointer', transition: 'all .15s' }
export const tabActive: CSSProperties = { color: 'var(--acc)', borderColor: 'rgba(126,182,232,.35)', background: 'rgba(126,182,232,.05)' }
export const createBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  background: 'transparent', border: '1px solid var(--border)', borderLeft: 'none',
  color: 'var(--bright)', padding: '6px 18px', cursor: 'pointer', marginLeft: 'auto' }
export const list: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 1 }
export const row: CSSProperties = { background: 'var(--glass)',
  borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--border)',
  padding: '13px 15px', display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }
export const promoteWrap: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8,
  marginTop: 24, paddingTop: 18,
  borderTopWidth: 1, borderTopStyle: 'dashed', borderTopColor: 'rgba(126,182,232,.18)' }
export const promoteHdr: CSSProperties = { display: 'flex', alignItems: 'baseline', gap: 12 }
export const promoteLbl: CSSProperties = { fontSize: 12, letterSpacing: '.3em', color: 'var(--dim)',
  fontFamily: 'var(--mono)' }
export const promoteHint: CSSProperties = { fontSize: 12, letterSpacing: '.2em',
  color: 'rgba(255,255,255,.3)', fontFamily: 'var(--mono)' }
export const promoteBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  background: 'transparent', borderWidth: 1, borderStyle: 'solid', borderColor: 'rgba(126,182,232,.4)',
  color: 'var(--acc)', padding: '6px 14px', cursor: 'pointer', alignSelf: 'center', flexShrink: 0 }
export const rowSelected: CSSProperties = { borderColor: 'rgba(126,182,232,.55)',
  background: 'rgba(126,182,232,.06)' }
export const poemMergeBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  background: 'transparent', borderWidth: 1, borderStyle: 'solid', borderColor: 'var(--acc)',
  borderLeft: 'none', color: 'var(--acc)',
  padding: '5px 16px', cursor: 'pointer' }
export const poemMergeBar: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10,
  padding: '10px 12px', background: 'rgba(126,182,232,.06)',
  border: '1px solid rgba(126,182,232,.35)', flexWrap: 'wrap' }
export const poemMergeBarLbl: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: 'var(--acc)' }
export const poemMergeMiniBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  background: 'transparent', border: '1px solid var(--border)', color: 'var(--dim)',
  padding: '3px 10px', cursor: 'pointer' }
export const poemMergeOpt: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.15em',
  color: 'var(--dim)', display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }
export const poemMergeGoBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none',
  padding: '6px 18px', cursor: 'pointer' }
export const poemMergeGoBtnDisabled: CSSProperties = {
  opacity: 0.35, cursor: 'not-allowed',
}
export const poemMergeCancelBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: 'rgba(255,255,255,.4)', background: 'transparent',
  border: '1px solid var(--border)', padding: '5px 14px', cursor: 'pointer' }
export const poemMergeCheck: CSSProperties = { width: 16, height: 16, accentColor: 'var(--acc)',
  cursor: 'pointer', flexShrink: 0, marginTop: 2 }
export const rowBody: CSSProperties = { flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }
export const rowTitle: CSSProperties = { fontSize: 14, color: 'var(--bright)', letterSpacing: '.08em' }
export const rowSummary: CSSProperties = { fontSize: 12, color: 'rgba(126,182,232,.7)',
  fontFamily: 'var(--mono)', letterSpacing: '.1em' }
export const rowMeta: CSSProperties = { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12,
  fontSize: 12, color: 'var(--dim)', letterSpacing: '.05em' }
export const rowCount: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, color: 'rgba(255,255,255,.3)', letterSpacing: '.2em' }
export const dimText: CSSProperties = { color: 'rgba(255,255,255,.18)', fontFamily: 'var(--mono)', letterSpacing: '.3em' }
export const empty: CSSProperties = { fontSize: 12, color: 'rgba(255,255,255,.18)', fontFamily: 'var(--mono)', letterSpacing: '.2em', padding: '12px 0' }
export const emptyDim: CSSProperties = { fontSize: 12, color: 'rgba(255,255,255,.15)', fontFamily: 'var(--mono)', letterSpacing: '.2em', padding: '6px 4px' }

export const editWrap: CSSProperties = { background: 'var(--glass)', border: '1px solid rgba(126,182,232,.35)',
  padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }
export const titleIn: CSSProperties = { width: '100%', background: 'transparent', border: 'none',
  borderBottom: '1px solid var(--border)', color: 'var(--bright)',
  fontFamily: 'var(--serif)', fontSize: 18, padding: '8px 4px', outline: 'none', letterSpacing: '.1em' }
export const editRow: CSSProperties = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }
export const editLbl: CSSProperties = { fontSize: 12, letterSpacing: '.3em', color: 'var(--dim)',
  fontFamily: 'var(--mono)', minWidth: 56 }
export const statusBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  background: 'transparent', border: '1px solid var(--border)', color: 'rgba(255,255,255,.4)',
  padding: '5px 14px', cursor: 'pointer' }
export const statusOn: CSSProperties = { color: 'var(--acc)', borderColor: 'rgba(126,182,232,.45)', background: 'rgba(126,182,232,.06)' }
export const lockedNote: CSSProperties = { fontSize: 12, color: 'rgba(140,220,200,.7)', fontFamily: 'var(--mono)', letterSpacing: '.15em' }

export const sectionsWrap: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 12 }
export const secBlock: CSSProperties = { border: '1px solid var(--border)', padding: 10,
  background: 'rgba(0,0,0,.2)', display: 'flex', flexDirection: 'column', gap: 8 }
export const secHeader: CSSProperties = { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }
export const secKindSel: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  background: 'transparent', color: 'var(--acc)',
  border: '1px solid rgba(126,182,232,.35)', padding: '4px 8px', cursor: 'pointer', outline: 'none' }
export const secLabelIn: CSSProperties = { background: 'transparent', color: 'var(--bright)',
  border: '1px solid var(--border)', padding: '4px 8px', fontFamily: 'var(--serif)',
  fontSize: 12, outline: 'none', minWidth: 100 }
export const secLineCount: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12,
  color: 'rgba(255,255,255,.3)', letterSpacing: '.2em' }

export const linesBox: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4,
  borderTop: '1px solid var(--border)', paddingTop: 6 }
export const lineRow: CSSProperties = { display: 'flex', alignItems: 'center', gap: 6, padding: '4px 4px',
  background: 'transparent', transition: 'background .15s' }
export const lineRowOver: CSSProperties = { background: 'rgba(126,182,232,.08)', outline: '1px dashed rgba(126,182,232,.4)' }
export const lineRowDragging: CSSProperties = { opacity: 0.4 }
export const lineRowDup: CSSProperties = { background: 'rgba(140,220,200,.05)' }
export const lineInDup: CSSProperties = { color: 'rgba(140,220,200,.95)' }
export const dupChip: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.1em',
  color: '#0a0a0a', background: 'rgba(140,220,200,.85)',
  padding: '1px 5px', alignSelf: 'center' }
export const lineHandle: CSSProperties = { color: 'rgba(255,255,255,.25)', fontFamily: 'var(--mono)',
  fontSize: 12, cursor: 'grab', userSelect: 'none', padding: '0 2px' }
export const lineNum: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, color: 'rgba(255,255,255,.3)',
  letterSpacing: '.15em', minWidth: 22 }
export const lineIn: CSSProperties = { flex: 1, background: 'transparent', border: 'none',
  borderBottom: '1px solid var(--border)', color: 'var(--bright)',
  fontFamily: 'var(--serif)', fontSize: 14, padding: '4px 6px', outline: 'none', letterSpacing: '.06em' }
export const miniBtn: CSSProperties = { background: 'transparent', border: '1px solid var(--border)',
  color: 'rgba(255,255,255,.5)', fontFamily: 'var(--mono)', fontSize: 12,
  width: 24, height: 24, cursor: 'pointer', padding: 0 }
export const miniBtnDel: CSSProperties = { ...miniBtn, color: 'rgba(220,90,90,.6)' }
export const addRow: CSSProperties = { display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }
export const addGroup: CSSProperties = { display: 'inline-flex', alignItems: 'stretch' }
export const countSel: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.15em',
  background: 'transparent', color: 'var(--dim)',
  border: '1px solid var(--border)', borderLeft: 'none',
  padding: '5px 8px', cursor: 'pointer', outline: 'none' }
export const addBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  background: 'transparent', border: '1px solid var(--border)', color: 'var(--dim)',
  padding: '5px 12px', cursor: 'pointer' }
export const pickerBox: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 2,
  maxHeight: 220, overflowY: 'auto', border: '1px solid var(--border)', padding: '6px' }
export const pickerItem: CSSProperties = { textAlign: 'left', background: 'transparent',
  border: '1px solid transparent', color: 'var(--mid)', fontFamily: 'var(--serif)',
  fontSize: 12, padding: '6px 8px', cursor: 'pointer', whiteSpace: 'pre-wrap', lineHeight: 1.6 }

export const addSecWrap: CSSProperties = { position: 'relative', display: 'flex', flexDirection: 'column' }
export const addSecBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  background: 'transparent', border: '1px dashed var(--border)', color: 'var(--bright)',
  padding: '8px 16px', cursor: 'pointer', alignSelf: 'flex-start' }
export const addSecMenu: CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }
export const addSecItem: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  background: 'transparent', border: '1px solid var(--border)', color: 'var(--dim)',
  padding: '5px 12px', cursor: 'pointer' }

export const noteIn: CSSProperties = { flex: 1, minWidth: 200, background: 'transparent',
  border: '1px solid var(--border)', color: 'var(--bright)',
  fontFamily: 'var(--serif)', fontSize: 12, padding: '6px 10px', outline: 'none' }
export const exportRow: CSSProperties = { display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }
export const exportBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  background: 'transparent', border: '1px solid var(--border)', color: 'var(--dim)',
  padding: '5px 14px', cursor: 'pointer' }
export const shuffleBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  background: 'transparent', border: '1px dashed rgba(126,182,232,.4)', color: 'var(--acc)',
  padding: '5px 14px', cursor: 'pointer' }
export const poetizeBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  background: 'rgba(126,182,232,.08)', border: '1px solid rgba(126,182,232,.5)', color: 'var(--acc)',
  padding: '5px 14px', cursor: 'pointer' }
export const poetizeErr: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.1em',
  color: 'var(--rej)', padding: '4px 0' }
export const poetizePreviewBox: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 8,
  border: '1px solid rgba(126,182,232,.4)', background: 'rgba(126,182,232,.05)',
  padding: '10px 12px', marginTop: 4 }
export const poetizePreviewLbl: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: 'var(--acc)' }
export const poetizePreviewLines: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 2,
  fontFamily: 'var(--serif)', fontSize: 14, lineHeight: 1.9, color: 'var(--bright)',
  letterSpacing: '.06em', paddingLeft: 8 }
export const poetizeApplyBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none',
  padding: '5px 16px', cursor: 'pointer' }
export const speakBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none',
  padding: '6px 16px', cursor: 'pointer' }
export const speakStopBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.25em',
  color: 'var(--rej)', background: 'transparent',
  border: '1px solid rgba(220,90,90,.4)', padding: '5px 16px', cursor: 'pointer' }
export const speakSel: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.15em',
  background: 'transparent', color: 'var(--dim)',
  border: '1px solid var(--border)', padding: '5px 8px', cursor: 'pointer', outline: 'none' }
export const xaiKeyIn: CSSProperties = { flex: 1, minWidth: 240, background: 'var(--glass)',
  border: '1px solid var(--border)', color: 'var(--mid)', fontFamily: 'var(--mono)',
  fontSize: 12, padding: '5px 10px', outline: 'none' }
export const editBtnRow: CSSProperties = { display: 'flex', gap: 10, marginTop: 4, flexWrap: 'wrap' }
export const saveBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none', padding: '7px 20px', cursor: 'pointer' }
export const cancelBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: 'rgba(255,255,255,.4)', background: 'transparent',
  border: '1px solid var(--border)', padding: '6px 20px', cursor: 'pointer' }
export const deleteBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.3em',
  color: 'var(--rej)', background: 'transparent',
  border: '1px solid rgba(220,90,90,.4)', padding: '6px 20px', cursor: 'pointer', marginLeft: 'auto' }
