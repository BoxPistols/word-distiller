'use client'

// 組詩エディタ内: セクション種別を選んで新規セクションを追加する小さいドロップダウン

import { memo, useState } from 'react'
import { POEM_SECTION_KIND_LABELS } from '@/lib/types'
import type { PoemSectionKind } from '@/lib/types'
import * as s from './styles'

const SECTION_KINDS: PoemSectionKind[] =
  ['intro', 'verse_a', 'verse_b', 'pre_chorus', 'chorus', 'bridge', 'outro', 'free']

interface Props {
  onAdd: (kind: PoemSectionKind) => void
}

function AddSectionRow({ onAdd }: Props) {
  const [open, setOpen] = useState(false)
  return (
    <div style={s.addSecWrap}>
      <button onClick={() => setOpen(o => !o)} style={s.addSecBtn}>
        ＋ セクション追加 {open ? '▲' : '▼'}
      </button>
      {open && (
        <div style={s.addSecMenu}>
          {SECTION_KINDS.map(k => (
            <button key={k} onClick={() => { onAdd(k); setOpen(false) }} style={s.addSecItem}>
              {POEM_SECTION_KIND_LABELS[k]}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default memo(AddSectionRow)
