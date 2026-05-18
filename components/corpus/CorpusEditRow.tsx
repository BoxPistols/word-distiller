'use client'

// コーパス 1 件の編集行 (text / verdict / reason / tags の patch を組み立てて onSave)

import { useState } from 'react'
import { ACCEPT_TAGS, REJECT_TAGS } from '@/lib/types'
import type { CorpusItem, Verdict } from '@/lib/types'
import * as s from './styles'

interface UpdatePatch {
  text?: string
  verdict?: Verdict
  reason?: string
  tags?: string[]
}

interface Props {
  item: CorpusItem
  onSave: (patch: UpdatePatch) => void | Promise<void>
  onCancel: () => void
}

export default function CorpusEditRow({ item, onSave, onCancel }: Props) {
  const [text, setText]       = useState(item.text)
  const [verdict, setVerdict] = useState<Verdict>(item.verdict)
  const [reason, setReason]   = useState(item.reason ?? '')
  const [tags, setTags]       = useState<string[]>(item.tags ?? [])
  const [saving, setSaving]   = useState(false)

  const candidateTags = verdict === 'accepted' ? ACCEPT_TAGS : REJECT_TAGS
  const toggleTag = (t: string) =>
    setTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])

  const handleSave = async () => {
    if (saving) return
    setSaving(true)
    const patch: UpdatePatch = {}
    if (text !== item.text)         patch.text = text
    if (verdict !== item.verdict)   patch.verdict = verdict
    if (reason !== (item.reason ?? '')) patch.reason = reason
    const tagsChanged = tags.length !== (item.tags?.length ?? 0)
      || tags.some((t, i) => t !== item.tags?.[i])
    if (tagsChanged) patch.tags = tags
    if (Object.keys(patch).length === 0) { onCancel(); return }
    try { await onSave(patch) } finally { setSaving(false) }
  }

  return (
    <div style={s.editWrap}>
      <textarea value={text} onChange={e => setText(e.target.value)} style={s.editTa} rows={4} />
      <div style={s.editRow}>
        <span style={s.editLbl}>判定</span>
        <button onClick={() => setVerdict('accepted')}
          style={{ ...s.verdictBtn, ...(verdict === 'accepted' ? s.verdictAcc : {}) }}>採用</button>
        <button onClick={() => setVerdict('rejected')}
          style={{ ...s.verdictBtn, ...(verdict === 'rejected' ? s.verdictRej : {}) }}>却下</button>
      </div>
      <div style={s.editRow}>
        <span style={s.editLbl}>理由</span>
        <input value={reason} onChange={e => setReason(e.target.value)}
          placeholder="任意" style={s.editIn} />
      </div>
      <div>
        <span style={s.editLbl}>タグ</span>
        <div style={s.chipWrap}>
          {candidateTags.map(t => (
            <button key={t} onClick={() => toggleTag(t)}
              style={{ ...s.chip, ...(tags.includes(t) ? s.chipOn : {}) }}>{t}</button>
          ))}
        </div>
      </div>
      <div style={s.editBtnRow}>
        <button onClick={handleSave} disabled={saving} style={s.saveBtn}>
          {saving ? '——' : '保存'}
        </button>
        <button onClick={onCancel} disabled={saving} style={s.cancelBtn}>取消</button>
      </div>
    </div>
  )
}
