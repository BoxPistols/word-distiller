'use client'

// セクション 1 つ分の編集ブロック
// 行の編集 / 並び替え (DnD + ↑↓ボタン) / 採用断片からの追加 / ランダム語追加 / AI 意味付け

import { useState } from 'react'
import { POEM_SECTION_KIND_LABELS } from '@/lib/types'
import type { CorpusItem, PoemSection, PoemSectionKind } from '@/lib/types'
import { normalizeText } from '@/lib/dedupe'
import { pickRandomWord } from './utils'
import * as s from './styles'

const SECTION_KINDS: PoemSectionKind[] =
  ['intro', 'verse_a', 'verse_b', 'pre_chorus', 'chorus', 'bridge', 'outro', 'free']

interface Props {
  section: PoemSection
  index: number
  total: number
  locked: boolean
  acceptedCorpus: CorpusItem[]
  dupLineKeys: Set<string>
  dupFilter: boolean
  onUpdate: (s: PoemSection) => void
  onMove: (dir: -1 | 1) => void
  onRemove: () => void
  onPoetize?: (lines: string[]) => Promise<string[]>
}

export default function SectionBlock({
  section, index, total, locked, acceptedCorpus, dupLineKeys, dupFilter,
  onUpdate, onMove, onRemove, onPoetize,
}: Props) {
  const [showCorpusPicker, setShowCorpusPicker] = useState(false)
  const [randomCount, setRandomCount] = useState(1)
  const [dragIdx, setDragIdx] = useState<number | null>(null)
  const [overIdx, setOverIdx] = useState<number | null>(null)
  const [poetizing, setPoetizing] = useState(false)
  const [poetizedPreview, setPoetizedPreview] = useState<string[] | null>(null)
  const [poetizeError, setPoetizeError] = useState<string | null>(null)

  const updateLine = (i: number, v: string) =>
    onUpdate({ ...section, lines: section.lines.map((l, k) => k === i ? v : l) })

  const removeLine = (i: number) =>
    onUpdate({ ...section, lines: section.lines.filter((_, k) => k !== i) })

  const moveLine = (i: number, dir: -1 | 1) => {
    const j = i + dir
    if (j < 0 || j >= section.lines.length) return
    const next = [...section.lines]
    ;[next[i], next[j]] = [next[j], next[i]]
    onUpdate({ ...section, lines: next })
  }

  const addBlankLine = () =>
    onUpdate({ ...section, lines: [...section.lines, ''] })

  const addRandomLines = () => {
    const news: string[] = []
    for (let i = 0; i < randomCount; i++) news.push(pickRandomWord())
    onUpdate({ ...section, lines: [...section.lines, ...news] })
  }

  const addCorpusLine = (text: string) =>
    onUpdate({ ...section, lines: [...section.lines, text] })

  const onDragStart = (i: number) => (e: React.DragEvent) => {
    if (locked) return
    setDragIdx(i)
    e.dataTransfer.effectAllowed = 'move'
  }
  const onDragOver = (i: number) => (e: React.DragEvent) => {
    if (locked || dragIdx === null) return
    e.preventDefault()
    setOverIdx(i)
  }
  const onDrop = (i: number) => (e: React.DragEvent) => {
    if (locked || dragIdx === null) return
    e.preventDefault()
    if (dragIdx === i) { setDragIdx(null); setOverIdx(null); return }
    const next = [...section.lines]
    const [moved] = next.splice(dragIdx, 1)
    next.splice(i, 0, moved)
    onUpdate({ ...section, lines: next })
    setDragIdx(null); setOverIdx(null)
  }
  const onDragEnd = () => { setDragIdx(null); setOverIdx(null) }

  const handlePoetize = async () => {
    if (!onPoetize) return
    const validLines = section.lines.filter(l => l.trim())
    if (!validLines.length) return
    setPoetizing(true); setPoetizeError(null)
    try {
      const result = await onPoetize(section.lines)
      if (result.length === 0) { setPoetizeError('生成結果が空でした'); return }
      setPoetizedPreview(result)
    } catch (e) {
      setPoetizeError(e instanceof Error ? e.message : String(e))
    } finally {
      setPoetizing(false)
    }
  }
  const acceptPoetized = () => {
    if (!poetizedPreview) return
    onUpdate({ ...section, lines: poetizedPreview })
    setPoetizedPreview(null)
  }
  const appendPoetized = () => {
    if (!poetizedPreview) return
    onUpdate({ ...section, lines: [...section.lines, ...poetizedPreview] })
    setPoetizedPreview(null)
  }
  const cancelPoetized = () => { setPoetizedPreview(null); setPoetizeError(null) }

  return (
    <div style={s.secBlock}>
      {/* セクションヘッダー: kind 選択 / 自由ラベル / 移動 / 削除 */}
      <div style={s.secHeader}>
        <select value={section.kind} disabled={locked}
          onChange={e => onUpdate({ ...section, kind: e.target.value as PoemSectionKind })}
          style={s.secKindSel}>
          {SECTION_KINDS.map(k => (
            <option key={k} value={k}>{POEM_SECTION_KIND_LABELS[k]}</option>
          ))}
        </select>
        {section.kind === 'free' && (
          <input value={section.label ?? ''} disabled={locked}
            onChange={e => onUpdate({ ...section, label: e.target.value })}
            placeholder="セクション名" style={s.secLabelIn} />
        )}
        <span style={s.secLineCount}>{section.lines.length} 行</span>
        <span style={{ flex: 1 }} />
        <button onClick={() => onMove(-1)} disabled={locked || index === 0}
          style={s.miniBtn} title="セクションを上へ">↑</button>
        <button onClick={() => onMove(+1)} disabled={locked || index === total - 1}
          style={s.miniBtn} title="セクションを下へ">↓</button>
        <button onClick={() => { if (confirm('このセクションを削除しますか？')) onRemove() }}
          disabled={locked} style={s.miniBtnDel} title="セクション削除">×</button>
      </div>

      {/* 行リスト */}
      <div style={s.linesBox}>
        {section.lines.length === 0 ? (
          <div style={s.emptyDim}>—— 行を追加</div>
        ) : (
          section.lines.map((line, i) => {
            const isDup = dupLineKeys.has(normalizeText(line))
            const dimmed = dupFilter && !isDup
            return (
              <div key={i} style={{
                ...s.lineRow,
                ...(overIdx === i && dragIdx !== null ? s.lineRowOver : {}),
                ...(dragIdx === i ? s.lineRowDragging : {}),
                ...(isDup ? s.lineRowDup : {}),
                ...(dimmed ? { opacity: 0.2 } : {}),
              }}
                draggable={!locked}
                onDragStart={onDragStart(i)}
                onDragOver={onDragOver(i)}
                onDrop={onDrop(i)}
                onDragEnd={onDragEnd}>
                <span style={s.lineHandle} title="ドラッグで並べ替え">⋮⋮</span>
                <span style={s.lineNum}>{String(i + 1).padStart(2, '0')}</span>
                <input value={line}
                  onChange={e => updateLine(i, e.target.value)}
                  disabled={locked}
                  style={{ ...s.lineIn, ...(isDup ? s.lineInDup : {}) }} />
                {isDup && <span style={s.dupChip} title="他のセクションにも同じ行があります">重</span>}
                <button onClick={() => moveLine(i, -1)} disabled={locked || i === 0} style={s.miniBtn} title="上へ">↑</button>
                <button onClick={() => moveLine(i, +1)} disabled={locked || i === section.lines.length - 1} style={s.miniBtn} title="下へ">↓</button>
                <button onClick={() => removeLine(i)} disabled={locked} style={s.miniBtnDel} title="削除">×</button>
              </div>
            )
          })
        )}
      </div>

      {!locked && (
        <>
          <div style={s.addRow}>
            <button onClick={addBlankLine} style={s.addBtn}>＋ 空行</button>
            <span style={s.addGroup}>
              <button onClick={addRandomLines} style={s.addBtn}>＋ ランダム</button>
              <select value={randomCount} onChange={e => setRandomCount(+e.target.value)} style={s.countSel}>
                {[1, 3, 5, 8, 12].map(n => <option key={n} value={n}>{n} 個</option>)}
              </select>
            </span>
            <button onClick={() => setShowCorpusPicker(v => !v)} style={s.addBtn}>
              ＋ 採用から　{showCorpusPicker ? '▲' : '▼'}
            </button>
            {onPoetize && (
              <button onClick={handlePoetize} disabled={poetizing || !section.lines.some(l => l.trim())}
                style={s.poetizeBtn}>
                {poetizing ? '生成中…' : 'AI 意味付け'}
              </button>
            )}
          </div>
          {showCorpusPicker && (
            <div style={s.pickerBox}>
              {acceptedCorpus.length === 0
                ? <div style={s.empty}>採用断片がまだありません</div>
                : acceptedCorpus.map(c => (
                  <button key={c.id} onClick={() => addCorpusLine(c.text)} style={s.pickerItem}>
                    {c.text.length > 60 ? c.text.slice(0, 60) + '…' : c.text}
                  </button>
                ))
              }
            </div>
          )}
          {poetizeError && (
            <div style={s.poetizeErr}>意味付け失敗: {poetizeError}</div>
          )}
          {poetizedPreview && (
            <div style={s.poetizePreviewBox}>
              <div style={s.poetizePreviewLbl}>生成案</div>
              <div style={s.poetizePreviewLines}>
                {poetizedPreview.map((l, i) => <div key={i}>{l || '　'}</div>)}
              </div>
              <div style={s.addRow}>
                <button onClick={acceptPoetized} style={s.poetizeApplyBtn}>採用（置換）</button>
                <button onClick={appendPoetized} style={s.addBtn}>下に追加</button>
                <button onClick={cancelPoetized} style={s.addBtn}>取消</button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
