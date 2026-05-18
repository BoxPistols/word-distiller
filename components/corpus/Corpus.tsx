'use client'

// コーパス — 採用/却下の断片を一覧、編集、削除、組詩へのマージを行うパネル
// 編集行は CorpusEditRow に切り出し済み

import { useMemo, useState } from 'react'
import type { CorpusItem, Poem, Verdict } from '@/lib/types'
import { findDuplicateIds } from '@/lib/dedupe'
import CorpusEditRow from './CorpusEditRow'
import * as s from './styles'

interface UpdatePatch {
  text?: string
  verdict?: Verdict
  reason?: string
  tags?: string[]
}

interface Props {
  corpus: CorpusItem[]
  poems?: Poem[]   // 「組詩で使用中」バッジ用に逆引きする
  onRemove: (id: string) => void
  onUpdate: (id: string, patch: UpdatePatch) => void | Promise<void>
  onExport: (type: 'text' | 'json') => void
  onMergeToPoem?: (items: CorpusItem[], options: { dedupe: boolean }) => void | Promise<void>
}

export default function Corpus({ corpus, poems, onRemove, onUpdate, onExport, onMergeToPoem }: Props) {
  const [tab, setTab]                 = useState<'accepted' | 'rejected'>('accepted')
  const [editId, setEditId]           = useState<string | null>(null)
  const [mergeMode, setMergeMode]     = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [dedupeOnMerge, setDedupeOnMerge] = useState(true)
  const accepted = corpus.filter(c => c.verdict === 'accepted')
  const rejected = corpus.filter(c => c.verdict === 'rejected')
  const items = tab === 'accepted' ? accepted : rejected
  // 採用 / 却下 それぞれの中で同じ text が複数あるものを重複として検出
  const dupIds = useMemo(() => findDuplicateIds(items), [items])

  // 組詩のどれかで使われている corpus.id を逆引き → 「使用中」バッジ
  const usedCorpusIds = useMemo(() => {
    const set = new Set<string>()
    for (const p of poems ?? []) {
      for (const cid of p.source_corpus_ids ?? []) set.add(cid)
    }
    return set
  }, [poems])

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id); else next.add(id)
      return next
    })
  const selectAll = () => setSelectedIds(new Set(items.map(i => i.id)))
  const clearSelect = () => setSelectedIds(new Set())
  const exitMerge = () => { setMergeMode(false); clearSelect() }
  const handleMerge = async () => {
    if (!onMergeToPoem) return
    const picked = items.filter(i => selectedIds.has(i.id))
    if (picked.length === 0) return
    await onMergeToPoem(picked, { dedupe: dedupeOnMerge })
    exitMerge()
  }

  return (
    <div style={s.wrap}>
      <div style={s.hdr}>
        <span style={s.lbl}>コーパス</span>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
          {onMergeToPoem && tab === 'accepted' && !mergeMode && (
            <button onClick={() => setMergeMode(true)} style={s.mergeBtn}>マージ</button>
          )}
          <span style={s.stat}>採用 {accepted.length} / 却下 {rejected.length}</span>
        </div>
      </div>

      <div style={s.tabs}>
        {(['accepted', 'rejected'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            style={{ ...s.tabBtn, ...(tab === t ? s.tabActive : {}) }}>
            {t === 'accepted' ? '採用' : '却下'}
          </button>
        ))}
      </div>

      {/* マージモード: 操作バー */}
      {mergeMode && (
        <div style={s.mergeBar}>
          <span style={s.mergeBarLbl}>{selectedIds.size} 件選択中</span>
          <button onClick={selectAll} style={s.mergeMiniBtn}>全選択</button>
          <button onClick={clearSelect} style={s.mergeMiniBtn}>選択解除</button>
          <label style={s.mergeOpt}>
            <input type="checkbox" checked={dedupeOnMerge}
              onChange={e => setDedupeOnMerge(e.target.checked)} />
            重複行を統合
          </label>
          <span style={{ flex: 1 }} />
          <button onClick={handleMerge} disabled={selectedIds.size === 0} style={s.mergeGoBtn}>
            組詩を作る
          </button>
          <button onClick={exitMerge} style={s.mergeCancelBtn}>閉じる</button>
        </div>
      )}

      <div style={s.list}>
        {items.length === 0
          ? <div style={s.empty}>——</div>
          : items.map(item => (
            editId === item.id ? (
              <CorpusEditRow
                key={item.id}
                item={item}
                onSave={async patch => { await onUpdate(item.id, patch); setEditId(null) }}
                onCancel={() => setEditId(null)}
              />
            ) : (
              <div key={item.id} style={{
                ...s.row,
                ...(item.verdict === 'rejected' ? s.rowRej : {}),
                ...(dupIds.has(item.id) ? s.rowDup : {}),
                ...(mergeMode && selectedIds.has(item.id) ? s.rowSelected : {}),
                ...(mergeMode ? { cursor: 'pointer' } : {}),
              }}
                onClick={mergeMode ? () => toggleSelect(item.id) : undefined}>
                {mergeMode && (
                  <input type="checkbox" checked={selectedIds.has(item.id)}
                    onChange={() => toggleSelect(item.id)}
                    onClick={e => e.stopPropagation()}
                    style={s.mergeCheck} />
                )}
                <div style={s.body}>
                  <div style={s.txt}>{item.text}</div>
                  <div style={s.meta}>
                    {usedCorpusIds.has(item.id) && <span style={s.usedBadge}>組詩使用中</span>}
                    {dupIds.has(item.id) && <span style={s.dupBadge}>重複</span>}
                    {item.reason && <span style={s.reason}>{item.reason}</span>}
                    {item.tags?.length > 0 && (
                      <div style={s.tagWrap}>
                        {item.tags.map(t => <span key={t} style={s.tag}>{t}</span>)}
                      </div>
                    )}
                  </div>
                </div>
                {!mergeMode && (
                  <div style={s.actions}>
                    <button onClick={() => setEditId(item.id)} style={s.editBtn} title="編集">編集</button>
                    <button onClick={() => onRemove(item.id)} style={s.rmBtn} title="削除">×</button>
                  </div>
                )}
              </div>
            )
          ))
        }
      </div>

      <div style={s.botRow}>
        <button onClick={() => onExport('text')} style={s.tbtn} disabled={!corpus.length}>書き出す</button>
        <button onClick={() => onExport('json')} style={s.tbtn} disabled={!corpus.length}>JSON</button>
      </div>
    </div>
  )
}
