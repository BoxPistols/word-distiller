'use client'

// メロディ表示 — メタ情報 + note grid（再生中ノートをハイライト）+ クリアボタン

import { memo } from 'react'
import type { Melody } from '@/app/api/compose/route'
import * as s from './styles'

interface Props {
  melody: Melody
  activeIdx: number
  onClear: () => void
}

function MelodyView({ melody, activeIdx, onClear }: Props) {
  return (
    <div style={s.meloBox}>
      <div style={s.meloMeta}>
        <span>♩ = {melody.bpm}</span>
        <span>{melody.key}</span>
        <span>リード {melody.notes.length} 音</span>
        {melody.bass && melody.bass.length > 0 && <span>ベース {melody.bass.length} 音</span>}
        {melody.chords && melody.chords.length > 0 && <span>コード {melody.chords.length} 個</span>}
        <span style={{ flex: 1 }} />
        <button onClick={onClear} style={s.clearBtn} title="保存済みメロディを破棄して再生成可能にする">
          クリア
        </button>
      </div>
      <div style={s.noteGrid}>
        {melody.notes.map((n, i) => (
          <div
            key={i}
            style={{ ...s.noteCell, ...(i === activeIdx ? s.noteCellActive : {}) }}
            title={`${n.pitch} / ${n.duration}`}
          >
            <div style={s.notePitch}>{n.pitch}</div>
            <div style={s.noteLyric}>{n.lyric ?? ''}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default memo(MelodyView)
