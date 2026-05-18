'use client'

// 組詩エディタ — 1 つの Poem を開いて編集する画面
// 状態（下書き/清書/製本版）変更 / セクション群の追加・並び替え / シャッフル / 重複行制御 /
// 書き出し（テキスト・Markdown・JSON）/ TTS 読み上げ（browser / xAI）

import { useEffect, useMemo, useState } from 'react'
import { POEM_STATUS_LABELS } from '@/lib/types'
import type { CorpusItem, Poem, PoemSection, PoemSectionKind, PoemStatus } from '@/lib/types'
import { findDuplicateLines } from '@/lib/dedupe'
import { getProvider, TTS_PROVIDER_LABELS } from '@/lib/tts'
import type { TtsProviderId, TtsVoice } from '@/lib/tts'
import SectionBlock from './SectionBlock'
import AddSectionRow from './AddSectionRow'
import {
  countLines, dedupeSectionsGlobal, dedupeSectionsScoped,
  formatPoemAsMarkdown, formatPoemAsText, newId, sectionLabel, shuffleArray,
} from './utils'
import * as s from './styles'

const STATUSES: PoemStatus[] = ['draft', 'fair_copy', 'bound']

type PatchInput = Partial<Pick<Poem, 'title' | 'sections' | 'status' | 'source_corpus_ids' | 'random_words' | 'note'>>

interface Props {
  poem: Poem
  acceptedCorpus: CorpusItem[]
  authToken?: string
  onUpdate: (patch: PatchInput) => void | Promise<void>
  onRemove: () => void
  onClose: () => void
  onPoetize?: (lines: string[]) => Promise<string[]>
}

export default function PoemEditor({
  poem, acceptedCorpus, authToken, onUpdate, onRemove, onClose, onPoetize,
}: Props) {
  const [title, setTitle]       = useState(poem.title)
  const [status, setStatus]     = useState<PoemStatus>(poem.status)
  const [sections, setSections] = useState<PoemSection[]>(poem.sections)
  const [note, setNote]         = useState(poem.note ?? '')
  const [exportType, setExportType] = useState<'text' | 'markdown' | 'json' | null>(null)
  // 重複フィルタ: ON で「重」バッジ付きの行以外を淡色化（俯瞰用）
  const [dupFilter, setDupFilter] = useState(false)
  // 音声読み上げ — provider 抽象化対応
  const [providerId, setProviderId] = useState<TtsProviderId>('browser')
  const [speaking, setSpeaking]     = useState(false)
  const [speakRate, setSpeakRate]   = useState(1.0)
  const [voices, setVoices]         = useState<TtsVoice[]>([])
  const [voiceId, setVoiceId]       = useState<string>('')
  const [byokKey, setByokKey]       = useState<string>('')
  const [speakError, setSpeakError] = useState<string | null>(null)

  const provider = getProvider(providerId)
  const speechSupported = provider.isAvailable()

  // localStorage から xAI BYOK 取得
  useEffect(() => {
    if (typeof window === 'undefined') return
    setByokKey(localStorage.getItem('d_xai_key') || '')
  }, [])

  // provider 切替時に voices をリロード、現在の voiceId をリセット
  useEffect(() => {
    if (!speechSupported) { setVoices([]); return }
    let cancelled = false
    provider.getVoices().then(vs => {
      if (cancelled) return
      setVoices(vs)
      setVoiceId('')
    })
    return () => {
      cancelled = true
      provider.cancel()
      setSpeaking(false)
    }
  }, [providerId, speechSupported, provider])

  const saveByok = (k: string) => {
    setByokKey(k)
    if (typeof window === 'undefined') return
    if (k) localStorage.setItem('d_xai_key', k)
    else localStorage.removeItem('d_xai_key')
  }

  const locked = status === 'bound'

  // 全セクションの行を集計して、重複している正規化キー集合を作る
  const dupLineKeys = useMemo(() => {
    const all = sections.flatMap(sec => sec.lines)
    return findDuplicateLines(all)
  }, [sections])

  // セクション操作
  const updateSection = (idx: number, next: PoemSection) =>
    setSections(prev => prev.map((sec, i) => i === idx ? next : sec))

  const removeSection = (idx: number) =>
    setSections(prev => prev.filter((_, i) => i !== idx))

  const moveSection = (idx: number, dir: -1 | 1) => {
    setSections(prev => {
      const j = idx + dir
      if (j < 0 || j >= prev.length) return prev
      const next = [...prev]
      ;[next[idx], next[j]] = [next[j], next[idx]]
      return next
    })
  }

  const addSection = (kind: PoemSectionKind) => {
    setSections(prev => [...prev, {
      id: newId(),
      kind,
      lines: [],
      ...(kind === 'free' ? { label: '自由' } : {}),
    }])
  }

  // シャッフル: 「セクション内行」「全行（境界越え）」「セクション順」の 3 種
  const shuffleLinesInSections = () => {
    setSections(prev => prev.map(sec => ({ ...sec, lines: shuffleArray(sec.lines) })))
  }
  const shuffleAllLines = () => {
    setSections(prev => {
      const allLines = prev.flatMap(sec => sec.lines)
      const shuffled = shuffleArray(allLines)
      let idx = 0
      return prev.map(sec => {
        const len = sec.lines.length
        const next = shuffled.slice(idx, idx + len)
        idx += len
        return { ...sec, lines: next }
      })
    })
  }
  const shuffleSectionOrder = () => {
    setSections(prev => shuffleArray(prev))
  }

  // 重複削除: 正規化キー一致の行を 1 件残してまとめて削除
  const dedupeLinesInSections = () => {
    const before = countLines(sections)
    const next = dedupeSectionsScoped(sections)
    const after = countLines(next)
    const removed = before - after
    if (removed === 0) { alert('セクション内に重複はありません'); return }
    if (!confirm(`各セクション内の重複 ${removed} 行を削除します。よろしいですか？`)) return
    setSections(next)
  }
  const dedupeAllLines = () => {
    const before = countLines(sections)
    const next = dedupeSectionsGlobal(sections)
    const after = countLines(next)
    const removed = before - after
    if (removed === 0) { alert('組詩全体に重複はありません'); return }
    if (!confirm(`組詩全体で重複 ${removed} 行を削除します（先に現れた行を残します）。よろしいですか？`)) return
    setSections(next)
  }

  const handleSave = async () => {
    const patch: PatchInput = {}
    if (title !== poem.title)             patch.title = title
    if (status !== poem.status)           patch.status = status
    if (note !== (poem.note ?? ''))       patch.note = note
    // sections の変更検知（深い比較は重いので JSON.stringify 比較で簡略化）
    if (JSON.stringify(sections) !== JSON.stringify(poem.sections)) patch.sections = sections
    if (Object.keys(patch).length === 0) { onClose(); return }
    await onUpdate(patch)
    onClose()
  }

  const handleSpeak = async () => {
    if (speaking) {
      provider.cancel()
      setSpeaking(false)
      return
    }
    // 各セクションのラベル + 行を「、」「。」で繋いで読ませる
    const text = sections
      .filter(sec => sec.lines.some(l => l.trim()))
      .map(sec => `${sectionLabel(sec)}。${sec.lines.filter(l => l.trim()).join('、')}。`)
      .join('　　')
    if (!text.trim()) return
    setSpeaking(true); setSpeakError(null)
    try {
      await provider.speak(text, {
        rate: speakRate,
        voiceId,
        authToken,
        byokKey: providerId === 'xai' ? byokKey : undefined,
        onEnd: () => setSpeaking(false),
      })
    } catch (e) {
      setSpeakError(e instanceof Error ? e.message : String(e))
      setSpeaking(false)
    }
  }

  const handleExport = (type: 'text' | 'markdown' | 'json') => {
    const tmp: Poem = { ...poem, title, sections, status, note }
    let body: string
    if (type === 'json') body = JSON.stringify(tmp, null, 2)
    else if (type === 'markdown') body = formatPoemAsMarkdown(tmp)
    else body = formatPoemAsText(tmp)
    navigator.clipboard.writeText(body).catch(() => {})
    setExportType(type)
    setTimeout(() => setExportType(null), 1500)
  }

  return (
    <div style={s.editWrap}>
      <input value={title} onChange={e => setTitle(e.target.value)}
        placeholder="無題" disabled={locked} style={s.titleIn} />

      <div style={s.editRow}>
        <span style={s.editLbl}>状態</span>
        {STATUSES.map(st => (
          <button key={st} onClick={() => setStatus(st)}
            style={{ ...s.statusBtn, ...(status === st ? s.statusOn : {}) }}>
            {POEM_STATUS_LABELS[st]}
          </button>
        ))}
        {locked && <span style={s.lockedNote}>※ 製本版は本文編集ロック中</span>}
      </div>

      {/* シャッフル — チューニング系 */}
      {!locked && sections.length > 0 && (
        <div style={s.editRow}>
          <span style={s.editLbl}>シャッフル</span>
          <button onClick={shuffleLinesInSections} style={s.shuffleBtn} title="各セクション内で行をランダム入れ替え">
            各部の行
          </button>
          <button onClick={shuffleAllLines} style={s.shuffleBtn} title="全行をセクション境界を跨いでシャッフル（行数は維持）">
            全行
          </button>
          <button onClick={shuffleSectionOrder} style={s.shuffleBtn} title="セクションの順序を入れ替え" disabled={sections.length < 2}>
            部の順
          </button>
        </div>
      )}

      {/* 重複: フィルタ表示 + 一括削除 */}
      {!locked && sections.length > 0 && dupLineKeys.size > 0 && (
        <div style={s.editRow}>
          <span style={s.editLbl}>重複行</span>
          <button onClick={() => setDupFilter(v => !v)}
            style={{ ...s.shuffleBtn, ...(dupFilter ? { background: 'var(--acc-dim)', color: 'var(--bright)' } : {}) }}
            title="重複していない行を淡色化して、重複箇所を俯瞰しやすくする">
            {dupFilter ? '俯瞰 ON' : '俯瞰'}
          </button>
          <button onClick={dedupeAllLines} style={s.shuffleBtn} title="組詩全体（セクション境界を跨ぐ）で重複行を 1 件残して削除">
            全体から重複を削除
          </button>
          <button onClick={dedupeLinesInSections} style={s.shuffleBtn} title="各セクション内で重複している行を 1 件残して削除（セクション間の同一行は保持）">
            各セクション内のみ
          </button>
          <span style={{ ...s.editLbl, color: 'var(--dim)' }}>{dupLineKeys.size} 種の重複</span>
        </div>
      )}

      {/* セクション群 */}
      <div style={s.sectionsWrap}>
        {sections.length === 0 ? (
          <div style={s.empty}>—— セクションを追加して組み始める</div>
        ) : (
          sections.map((sec, secIdx) => (
            <SectionBlock key={sec.id}
              section={sec}
              index={secIdx}
              total={sections.length}
              locked={locked}
              acceptedCorpus={acceptedCorpus}
              dupLineKeys={dupLineKeys}
              dupFilter={dupFilter}
              onUpdate={next => updateSection(secIdx, next)}
              onMove={dir => moveSection(secIdx, dir)}
              onRemove={() => removeSection(secIdx)}
              onPoetize={onPoetize}
            />
          ))
        )}
      </div>

      {!locked && <AddSectionRow onAdd={addSection} />}

      <div style={s.editRow}>
        <span style={s.editLbl}>メモ</span>
        <input value={note} onChange={e => setNote(e.target.value)}
          placeholder="任意" disabled={locked} style={s.noteIn} />
      </div>

      <div style={s.exportRow}>
        <span style={s.editLbl}>書き出し</span>
        <button onClick={() => handleExport('text')} style={s.exportBtn}>
          {exportType === 'text' ? 'コピー済' : 'テキスト'}
        </button>
        <button onClick={() => handleExport('markdown')} style={s.exportBtn}>
          {exportType === 'markdown' ? 'コピー済' : 'Markdown'}
        </button>
        <button onClick={() => handleExport('json')} style={s.exportBtn}>
          {exportType === 'json' ? 'コピー済' : 'JSON'}
        </button>
      </div>

      {/* 音声読み上げ — Web Speech API (機械音声) と xAI Grok TTS (自然音声) を切替 */}
      <div style={s.exportRow}>
        <span style={s.editLbl}>読み上げ</span>
        <select value={providerId} onChange={e => setProviderId(e.target.value as TtsProviderId)} style={s.speakSel}>
          {(['browser', 'xai'] as TtsProviderId[]).map(id => (
            <option key={id} value={id}>{TTS_PROVIDER_LABELS[id]}</option>
          ))}
        </select>
        <button onClick={handleSpeak} disabled={!speechSupported}
          style={speaking ? s.speakStopBtn : s.speakBtn}>
          {speaking ? '停止' : '再生'}
        </button>
        <select value={speakRate} onChange={e => setSpeakRate(+e.target.value)} style={s.speakSel}>
          <option value={0.7}>遅 0.7x</option>
          <option value={1.0}>標準 1.0x</option>
          <option value={1.3}>速 1.3x</option>
        </select>
        {voices.length > 0 && (
          <select value={voiceId} onChange={e => setVoiceId(e.target.value)} style={s.speakSel}>
            <option value="">声 (自動)</option>
            {voices.map(v => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
        )}
      </div>
      {/* xAI 選択時のみ BYOK key 入力欄 */}
      {providerId === 'xai' && (
        <div style={s.exportRow}>
          <span style={s.editLbl}></span>
          <input type="password" value={byokKey}
            onChange={e => saveByok(e.target.value)}
            placeholder="xAI API キー (任意 / 空ならサーバー設定使用)"
            style={s.xaiKeyIn}
            autoComplete="off" data-1p-ignore />
        </div>
      )}
      {speakError && <div style={s.poetizeErr}>読み上げ失敗: {speakError}</div>}

      <div style={s.editBtnRow}>
        <button onClick={handleSave} style={s.saveBtn}>保存して閉じる</button>
        <button onClick={onClose} style={s.cancelBtn}>変更を捨てる</button>
        <button onClick={() => { if (confirm('この組詩を削除しますか？')) onRemove() }}
          style={s.deleteBtn}>削除</button>
      </div>
    </div>
  )
}
