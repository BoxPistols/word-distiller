'use client'

// 映像モード — 歌詞に同期した抽象映像（朝霧モチーフ）
// 描画ロジックは useFogAnimation hook、設定 UI は VizControls に切り出し済み

import { useEffect, useMemo, useRef, useState } from 'react'
import type { Poem } from '@/lib/types'
import {
  SEC_PER_LINE_BASE, SPEED_MUL,
  type VizDensity, type VizSpeed, type VizStyle,
} from '@/lib/viz/particles'
import VizControls from './VizControls'
import { useFogAnimation } from './useFogAnimation'
import * as s from './styles'

interface Props {
  poems: Poem[]
}

export default function Visualizer({ poems }: Props) {
  const [poemId, setPoemId]       = useState('')
  const [sectionId, setSectionId] = useState('')
  const [style, setStyle]         = useState<VizStyle>('mist')
  const [density, setDensity]     = useState<VizDensity>('normal')
  const [speed, setSpeed]         = useState<VizSpeed>('normal')

  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  const sortedPoems = useMemo(() => {
    const order: Record<Poem['status'], number> = { bound: 0, fair_copy: 1, draft: 2 }
    return [...poems].sort((a, b) => order[a.status] - order[b.status])
  }, [poems])

  const currentPoem = sortedPoems.find(p => p.id === poemId)
  const currentSection = currentPoem?.sections.find(sec => sec.id === sectionId)
  const lines = currentSection?.lines ?? []
  // 表示用: 現在の speed で割った想定時間
  const totalDuration = lines.length * SEC_PER_LINE_BASE * SPEED_MUL[speed]

  const { playing, activeLine, start, stop } = useFogAnimation({
    canvasRef, lines, style, density, speed,
  })

  // 組詩切替時に先頭セクションを自動選択
  useEffect(() => {
    if (currentPoem && !currentPoem.sections.find(sec => sec.id === sectionId)) {
      setSectionId(currentPoem.sections[0]?.id ?? '')
      stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poemId, currentPoem, sectionId])

  return (
    <section style={s.sec}>
      <div style={s.lbl}>映像　——　歌詞に同期した抽象映像（朝霧モチーフ）</div>

      <div style={s.pickRow}>
        <select value={poemId} onChange={e => setPoemId(e.target.value)} style={s.selectStyle}>
          <option value="">組詩を選ぶ…</option>
          {sortedPoems.map(p => (
            <option key={p.id} value={p.id}>
              [{p.status === 'bound' ? '製' : p.status === 'fair_copy' ? '清' : '下'}] {p.title || '(無題)'}
            </option>
          ))}
        </select>
        <select
          value={sectionId}
          onChange={e => { setSectionId(e.target.value); stop() }}
          style={s.selectStyle}
          disabled={!currentPoem}
        >
          {currentPoem?.sections.length
            ? currentPoem.sections.map(sec => (
                <option key={sec.id} value={sec.id}>{sec.label || '(無題)'}</option>
              ))
            : <option value="">セクションなし</option>}
        </select>
      </div>

      <VizControls
        style={style}
        density={density}
        speed={speed}
        onStyleChange={setStyle}
        onDensityChange={setDensity}
        onSpeedChange={setSpeed}
      />

      <div style={s.canvasWrap}>
        <canvas ref={canvasRef} style={s.canvasStyle} />
        {!playing && lines.length > 0 && (
          <div style={s.overlayHint}>停止中　——　{lines.length} 行 / 約 {Math.round(totalDuration)} 秒</div>
        )}
      </div>

      <div style={s.actions}>
        <button
          onClick={() => playing ? stop() : start()}
          disabled={!lines.length}
          style={playing ? s.stopBtn : s.playBtn}
        >
          {playing ? '停止' : '再生'}
        </button>
        {playing && activeLine >= 0 && (
          <span style={s.progress}>
            行 {activeLine + 1} / {lines.length}
          </span>
        )}
      </div>
    </section>
  )
}
