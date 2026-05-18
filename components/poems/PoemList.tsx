'use client'

// 組詩 — 採用断片やランダム語を行として組み、清書・製本版へ昇華させる
// 歌詞構造: イントロ / A メロ / B メロ / プリサビ / サビ / ブリッジ / アウトロ / 自由 のセクション群
// このファイルは「リスト表示 + マージモード制御」を担当。編集本体は PoemEditor、行操作は SectionBlock。

import { useState } from 'react'
import { POEM_STATUS_LABELS } from '@/lib/types'
import type { CorpusItem, Poem, PoemStatus } from '@/lib/types'
import PoemEditor from './PoemEditor'
import { firstNonEmptyLine, summarizeSections, totalLineCount } from './utils'
import * as s from './styles'

const STATUSES: PoemStatus[] = ['draft', 'fair_copy', 'bound']

type PatchInput = Partial<Pick<Poem, 'title' | 'sections' | 'status' | 'source_corpus_ids' | 'random_words' | 'note'>>

interface Props {
  poems: Poem[]
  acceptedCorpus: CorpusItem[]
  authToken?: string                  // Firebase IDトークン (xAI TTS proxy で使用)
  onCreate:  () => void | Promise<void>
  onUpdate: (id: string, patch: PatchInput) => void | Promise<void>
  onRemove: (id: string) => void | Promise<void>
  onMergePoems?: (
    poems: Poem[],
    options: { dedupe: boolean; flatten?: boolean; status?: PoemStatus }
  ) => void | Promise<void>
  // 単独の下書きを清書化（sections を 1 セクションに結合 + status=fair_copy で新規作成、元 draft は保持）
  onPromoteToFairCopy?: (draft: Poem) => void | Promise<void>
  onPoetize?: (lines: string[]) => Promise<string[]>
}

export default function PoemList({
  poems, acceptedCorpus, authToken,
  onCreate, onUpdate, onRemove, onMergePoems, onPromoteToFairCopy, onPoetize,
}: Props) {
  const [tab, setTab]       = useState<PoemStatus>('draft')
  const [openId, setOpenId] = useState<string | null>(null)
  const [mergeMode, setMergeMode]     = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [dedupeOnMerge, setDedupeOnMerge] = useState(true)
  const items = poems.filter(p => p.status === tab)
  // 清書タブにいる時は下書き候補も merge 操作の対象に含める。actions が見える poem を全部覆うように
  const candidates = tab === 'fair_copy' ? poems.filter(p => p.status === 'draft') : []
  const visiblePoems = candidates.length > 0 ? [...items, ...candidates] : items
  const counts = STATUSES.reduce((acc, st) => {
    acc[st] = poems.filter(p => p.status === st).length
    return acc
  }, {} as Record<PoemStatus, number>)

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  const selectAll = () => setSelectedIds(new Set(visiblePoems.map(i => i.id)))
  const clearSelect = () => setSelectedIds(new Set())
  const exitMerge = () => { setMergeMode(false); clearSelect() }
  // 清書タブは 1 件でも actionable (清書化単独と同義)、他タブは 2 件以上必要
  const minSelection = tab === 'fair_copy' ? 1 : 2

  const handlePoemMerge = async () => {
    const picked = visiblePoems.filter(i => selectedIds.has(i.id))
    if (picked.length < minSelection) return
    // 1 件のみ + 清書タブ: 「清書にする」と等価動作にフォールバック
    if (picked.length === 1) {
      if (tab === 'fair_copy' && onPromoteToFairCopy) {
        await onPromoteToFairCopy(picked[0])
        exitMerge()
      }
      return
    }
    if (!onMergePoems) return
    // 清書タブからの merge は 1 セクション結合 + 清書直行。下書き/製本版タブからは従来通り
    const isFairCopyMerge = tab === 'fair_copy'
    await onMergePoems(picked, {
      dedupe: dedupeOnMerge,
      flatten: isFairCopyMerge,
      status: isFairCopyMerge ? 'fair_copy' : 'draft',
    })
    exitMerge()
  }

  // row / editor のレンダリングを items と drafts で共有する。promote=true の時のみ「清書にする」ボタンを右端に
  const renderPoemEntry = (p: Poem, options?: { promote?: boolean }) => {
    if (openId === p.id) {
      return (
        <PoemEditor key={p.id} poem={p}
          acceptedCorpus={acceptedCorpus}
          authToken={authToken}
          onUpdate={patch => onUpdate(p.id, patch)}
          onRemove={() => { onRemove(p.id); setOpenId(null) }}
          onClose={() => setOpenId(null)}
          onPoetize={onPoetize} />
      )
    }
    return (
      <div key={p.id} style={{
        ...s.row,
        ...(mergeMode && selectedIds.has(p.id) ? s.rowSelected : {}),
      }}
        onClick={() => mergeMode ? toggleSelect(p.id) : setOpenId(p.id)}>
        {mergeMode && (
          <input type="checkbox" checked={selectedIds.has(p.id)}
            onChange={() => toggleSelect(p.id)}
            onClick={e => e.stopPropagation()}
            style={s.poemMergeCheck} />
        )}
        <div style={s.rowBody}>
          <div style={s.rowTitle}>{p.title || '無題'}</div>
          {p.sections.length > 1 && (
            <div style={s.rowSummary}>{summarizeSections(p)}</div>
          )}
          <div style={s.rowMeta}>
            {firstNonEmptyLine(p) || <span style={s.dimText}>——</span>}
            <span style={s.rowCount}>
              {p.sections.length} 部 / {totalLineCount(p)} 行
            </span>
          </div>
        </div>
        {options?.promote && (
          <button
            onClick={e => {
              e.stopPropagation()
              if (onPromoteToFairCopy) {
                onPromoteToFairCopy(p)
              } else {
                // フォールバック: section 構造維持で status だけ昇格
                onUpdate(p.id, { status: 'fair_copy' })
              }
            }}
            style={s.promoteBtn}
            title="sections を 1 つに結合した清書 poem を新規作成（元の下書きは残ります）"
          >
            清書にする
          </button>
        )}
      </div>
    )
  }

  return (
    <div style={s.wrap}>
      <div style={s.hdr}>
        <span style={s.lbl}>組詩</span>
        <span style={s.stat}>
          {STATUSES.map(st => `${POEM_STATUS_LABELS[st]} ${counts[st]}`).join(' / ')}
        </span>
      </div>

      <div style={s.tabs}>
        {STATUSES.map(st => (
          <button key={st} onClick={() => setTab(st)}
            style={{ ...s.tabBtn, ...(tab === st ? s.tabActive : {}) }}>
            {POEM_STATUS_LABELS[st]}
          </button>
        ))}
        {onMergePoems && !mergeMode && visiblePoems.length >= 2 && (
          <button onClick={() => setMergeMode(true)} style={s.poemMergeBtn}>マージ</button>
        )}
        <button onClick={onCreate} style={s.createBtn}>新しく組む</button>
      </div>

      {/* マージモード操作バー */}
      {mergeMode && (
        <div style={s.poemMergeBar}>
          <span style={s.poemMergeBarLbl}>{selectedIds.size} 件選択中</span>
          <button onClick={selectAll} style={s.poemMergeMiniBtn}>全選択</button>
          <button onClick={clearSelect} style={s.poemMergeMiniBtn}>選択解除</button>
          <label style={s.poemMergeOpt}>
            <input type="checkbox" checked={dedupeOnMerge}
              onChange={e => setDedupeOnMerge(e.target.checked)} />
            重複行を統合
          </label>
          <span style={{ flex: 1 }} />
          <button
            onClick={handlePoemMerge}
            disabled={selectedIds.size < minSelection}
            style={{
              ...s.poemMergeGoBtn,
              ...(selectedIds.size < minSelection ? s.poemMergeGoBtnDisabled : {}),
            }}
            title={
              selectedIds.size < minSelection
                ? `${minSelection} 件以上選択してください`
                : tab === 'fair_copy'
                  ? '結合して清書 (fair_copy) を生成'
                  : 'マージして新しい下書きを生成'
            }
          >
            組詩を作る
          </button>
          <button onClick={exitMerge} style={s.poemMergeCancelBtn}>閉じる</button>
        </div>
      )}

      <div style={s.list}>
        {items.length === 0
          ? <div style={s.empty}>——</div>
          : items.map(p => renderPoemEntry(p))
        }
      </div>

      {/* 清書タブにいる時、下書きを「清書化候補」として下段に表示。マージ後の自然な動線 */}
      {tab === 'fair_copy' && (() => {
        const drafts = poems.filter(p => p.status === 'draft')
        if (drafts.length === 0) return null
        return (
          <section style={s.promoteWrap}>
            <div style={s.promoteHdr}>
              <span style={s.promoteLbl}>下書きから清書化候補</span>
              <span style={s.promoteHint}>{drafts.length} 件</span>
            </div>
            <div style={s.list}>
              {drafts.map(p => renderPoemEntry(p, { promote: true }))}
            </div>
          </section>
        )
      })()}
    </div>
  )
}
