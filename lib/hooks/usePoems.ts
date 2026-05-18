'use client'

// poems の購読 + CRUD + マージ + 清書化 (handlePromoteToFairCopy)
// corpus と同じく楽観的更新 → Firestore Admin API → 失敗時ロールバックの三段構え
//
// 楽観更新パターンは createPoemFlow (新規追加 → POST → temp id 置換) と
// patchPoemFlow / deletePoemFlow (既存更新 → PATCH/DELETE → 失敗時 prev 復元) に集約

import { useCallback, useEffect, useState } from 'react'
import { subscribePoems } from '@/lib/sync'
import { migrateLegacyPoem } from '@/lib/types'
import type { CorpusItem, Poem, PoemStatus } from '@/lib/types'

const POEMS_KEY = 'd_poems'

function loadPoems(): Poem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(POEMS_KEY) || '[]')
    return Array.isArray(raw) ? raw.map(migrateLegacyPoem) : []
  } catch { return [] }
}

function savePoems(items: Poem[]) {
  localStorage.setItem(POEMS_KEY, JSON.stringify(items))
}

type PatchInput = Partial<Pick<Poem, 'title' | 'sections' | 'status' | 'source_corpus_ids' | 'random_words' | 'note'>>
type SyncState = 'unknown' | 'db' | 'local'
type SetPoems = React.Dispatch<React.SetStateAction<Poem[]>>

interface AuthState {
  uid: string | null
  idToken: string | null
  authLoading: boolean
  syncState: SyncState  // ロールバック判断用
}

export interface UsePoemsResult {
  poems: Poem[]
  handlePoemCreate: () => Promise<void>
  handlePoemUpdate: (id: string, patch: PatchInput) => Promise<void>
  handlePoemRemove: (id: string) => Promise<void>
  handleMergeCorpusToPoem: (items: CorpusItem[], options: { dedupe: boolean }) => Promise<void>
  handleMergePoems: (
    selectedPoems: Poem[],
    options: { dedupe: boolean; flatten?: boolean; status?: PoemStatus }
  ) => Promise<void>
  handlePromoteToFairCopy: (draft: Poem) => Promise<void>
  handleSendPoolToPoem: (words: string[]) => Promise<void>
}

// 新規追加用の楽観更新フロー: temp id で先にローカル追加 → ログイン中なら POST で永続化 → saved を temp id に差し替え
async function createPoemFlow(
  setPoems: SetPoems,
  idToken: string | null,
  entry: Poem,
  postBody: Record<string, unknown>,
): Promise<void> {
  setPoems(prev => {
    const next = [entry, ...prev]
    savePoems(next)
    return next
  })
  if (!idToken) return
  try {
    const res = await fetch('/api/poems', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
      body: JSON.stringify(postBody),
    })
    if (res.ok) {
      const saved = await res.json() as Poem
      setPoems(prev => {
        const next = prev.map(p => p.id === entry.id ? saved : p)
        savePoems(next)
        return next
      })
    }
  } catch {}
}

// 既存更新の楽観更新フロー: 先に patch を適用 → PATCH → 失敗時は prev で復元 (syncState='db' のときのみ)
async function patchPoemFlow(
  setPoems: SetPoems,
  idToken: string | null,
  syncState: SyncState,
  id: string,
  patch: PatchInput,
): Promise<void> {
  let prev: Poem[] = []
  setPoems(p => {
    prev = p
    const next = p.map(x => x.id === id
      ? { ...x, ...patch, updated_at: new Date().toISOString() }
      : x)
    savePoems(next)
    return next
  })
  if (!idToken) return
  try {
    const res = await fetch(`/api/poems/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${idToken}` },
      body: JSON.stringify(patch),
    })
    if (res.ok) {
      const updated = await res.json() as Poem
      setPoems(p => {
        const next = p.map(x => x.id === id ? updated : x)
        savePoems(next)
        return next
      })
    } else if (syncState === 'db') {
      setPoems(prev); savePoems(prev)
    }
  } catch {
    if (syncState === 'db') { setPoems(prev); savePoems(prev) }
  }
}

// 削除の楽観更新フロー: 先に除去 → DELETE → 失敗時 prev で復元
async function deletePoemFlow(
  setPoems: SetPoems,
  idToken: string | null,
  syncState: SyncState,
  id: string,
): Promise<void> {
  let prev: Poem[] = []
  setPoems(p => {
    prev = p
    const next = p.filter(x => x.id !== id)
    savePoems(next)
    return next
  })
  if (!idToken) return
  try {
    const res = await fetch(`/api/poems/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${idToken}` },
    })
    if (!res.ok && syncState === 'db') { setPoems(prev); savePoems(prev) }
  } catch {
    if (syncState === 'db') { setPoems(prev); savePoems(prev) }
  }
}

// --- セクション組み立てヘルパ（マージ系 handler で共有） ---

function makeEmptySections(items: CorpusItem[], dedupe: boolean) {
  const seen = new Set<string>()
  const buildLines = (text: string): string[] => {
    const ls = text.split('\n').map(s => s.trim()).filter(Boolean)
    if (!dedupe) return ls
    const out: string[] = []
    for (const l of ls) {
      const key = l.replace(/\s+/g, ' ')
      if (seen.has(key)) continue
      seen.add(key)
      out.push(l)
    }
    return out
  }
  return items
    .map((it, i) => {
      const lines = buildLines(it.text)
      const head = lines[0]?.slice(0, 12) ?? ''
      return {
        id: crypto.randomUUID(),
        kind: 'free' as const,
        label: head ? `素材 ${i + 1}: ${head}` : `素材 ${i + 1}`,
        lines,
      }
    })
    .filter(s => s.lines.length > 0)
}

export function usePoems({ uid, idToken, authLoading, syncState }: AuthState): UsePoemsResult {
  const [poems, setPoems] = useState<Poem[]>([])

  // 認証状態に応じて poems を購読 (corpus と同じ三段構え)
  useEffect(() => {
    if (authLoading) return
    if (!uid || !idToken) {
      setPoems(loadPoems())
      return
    }
    const fetchViaApi = async () => {
      try {
        const res = await fetch('/api/poems', { headers: { Authorization: `Bearer ${idToken}` } })
        if (res.ok) {
          const data = await res.json() as Poem[] | { error: string }
          if (Array.isArray(data)) {
            const migrated = data.map(migrateLegacyPoem)
            setPoems(migrated); savePoems(migrated)
            return
          }
        }
      } catch {}
      setPoems(loadPoems())
    }
    const unsub = subscribePoems(uid, items => {
      setPoems(items); savePoems(items)
    }, {
      onError: () => fetchViaApi(),
    })
    return () => unsub()
  }, [uid, idToken, authLoading])

  // 空の下書きを 1 件作成
  const handlePoemCreate = useCallback(async () => {
    const now = new Date().toISOString()
    const entry: Poem = {
      id: crypto.randomUUID(),
      title: '', sections: [], status: 'draft',
      source_corpus_ids: [], random_words: [], note: '',
      created_at: now, updated_at: now,
    }
    await createPoemFlow(setPoems, idToken, entry, {})
  }, [idToken])

  const handlePoemUpdate = useCallback((id: string, patch: PatchInput) =>
    patchPoemFlow(setPoems, idToken, syncState, id, patch),
  [idToken, syncState])

  const handlePoemRemove = useCallback((id: string) =>
    deletePoemFlow(setPoems, idToken, syncState, id),
  [idToken, syncState])

  // 採用断片を複数選択して 1 つの組詩にマージ
  // 各採用断片が個別セクション（free/採用素材ラベル）として並ぶ。dedupe ON で重複行は統合
  const handleMergeCorpusToPoem = useCallback(async (
    items: CorpusItem[],
    options: { dedupe: boolean },
  ) => {
    if (!items.length) return
    const initSections = makeEmptySections(items, options.dedupe)
    if (!initSections.length) return

    // 自動タイトル: 各素材の最初の行(6文字)を連結
    const heads = initSections.map(s => s.lines[0]?.slice(0, 6) ?? '').filter(Boolean)
    const autoTitle = `素材 ${initSections.length} 件: `
      + heads.slice(0, 4).join(' / ')
      + (heads.length > 4 ? ' …' : '')

    const now = new Date().toISOString()
    const entry: Poem = {
      id: crypto.randomUUID(),
      title: autoTitle, sections: initSections, status: 'draft',
      source_corpus_ids: items.map(i => i.id),
      random_words: [],
      note: `${items.length} 件の採用断片からマージ${options.dedupe ? '（重複統合）' : ''}`,
      created_at: now, updated_at: now,
    }
    await createPoemFlow(setPoems, idToken, entry, {
      sections: initSections,
      source_corpus_ids: items.map(i => i.id),
      note: entry.note,
    })
  }, [idToken])

  // 既存の複数組詩をマージして 1 つの新組詩を作る
  // flatten=true なら全行を 1 セクション結合（清書化マージ）
  const handleMergePoems = useCallback(async (
    selectedPoems: Poem[],
    options: { dedupe: boolean; flatten?: boolean; status?: PoemStatus },
  ) => {
    if (selectedPoems.length < 2) return
    const seenLines = new Set<string>()
    const buildLines = (lines: string[]): string[] => {
      if (!options.dedupe) return [...lines]
      const out: string[] = []
      for (const l of lines) {
        const key = l.trim().replace(/\s+/g, ' ')
        if (!key) { out.push(l); continue }
        if (seenLines.has(key)) continue
        seenLines.add(key)
        out.push(l)
      }
      return out
    }
    const mergedSections = options.flatten
      ? (() => {
          const allLines = buildLines(
            selectedPoems.flatMap(p => p.sections.flatMap(s => s.lines))
          )
          if (allLines.length === 0) return []
          return [{
            id: crypto.randomUUID(),
            kind: 'free' as const,
            label: '清書',
            lines: allLines,
          }]
        })()
      : selectedPoems
          .flatMap(p => p.sections.map(s => ({
            ...s,
            id: crypto.randomUUID(),
            lines: buildLines(s.lines),
          })))
          .filter(s => s.lines.length > 0)
    if (!mergedSections.length) return

    const titles = selectedPoems.map(p => p.title).filter(Boolean)
    const autoTitle = titles.length > 0
      ? `${titles.slice(0, 3).join(' + ')}${titles.length > 3 ? ' …' : ''}${options.flatten ? ' (清書)' : ' (マージ)'}`
      : `${options.flatten ? '清書' : '組詩マージ'} ${selectedPoems.length} 件`
    const sourceIds = Array.from(new Set(
      selectedPoems.flatMap(p => p.source_corpus_ids ?? [])
    ))

    const status = options.status ?? 'draft'
    const noteSuffix = options.flatten ? '結合フラット化' : (options.dedupe ? '重複統合' : '')
    const now = new Date().toISOString()
    const entry: Poem = {
      id: crypto.randomUUID(),
      title: autoTitle, sections: mergedSections, status,
      source_corpus_ids: sourceIds, random_words: [],
      note: `${selectedPoems.length} 件の組詩を${options.flatten ? '結合して清書化' : 'マージ'}${noteSuffix ? `（${noteSuffix}）` : ''}`,
      created_at: now, updated_at: now,
    }
    await createPoemFlow(setPoems, idToken, entry, {
      title: autoTitle,
      sections: mergedSections,
      status,
      source_corpus_ids: sourceIds,
      note: entry.note,
    })
  }, [idToken])

  // 単独の下書きを清書化: sections を 1 つに結合、status='fair_copy' で新規 poem として並列生成（元 draft は無傷）
  const handlePromoteToFairCopy = useCallback(async (draft: Poem) => {
    const allLines = draft.sections.flatMap(s => s.lines.filter(l => l.trim()))
    if (allLines.length === 0) return
    const now = new Date().toISOString()
    const entry: Poem = {
      id: crypto.randomUUID(),
      title: draft.title || '清書',
      sections: [{
        id: crypto.randomUUID(),
        kind: 'free',
        label: '清書',
        lines: allLines,
      }],
      status: 'fair_copy',
      source_corpus_ids: draft.source_corpus_ids ?? [],
      random_words: draft.random_words ?? [],
      note: `「${draft.title || '無題'}」を清書化（結合フラット化、元下書きは保持）`,
      created_at: now, updated_at: now,
    }
    await createPoemFlow(setPoems, idToken, entry, {
      title: entry.title,
      sections: entry.sections,
      status: 'fair_copy',
      source_corpus_ids: entry.source_corpus_ids,
      random_words: entry.random_words,
      note: entry.note,
    })
  }, [idToken])

  // ランダム流し場の溜まりから新規組詩を作る
  // pool 全体を 1 つの「自由」セクションとして取り込む
  const handleSendPoolToPoem = useCallback(async (words: string[]) => {
    if (!words.length) return
    const now = new Date().toISOString()
    const initSections = [{
      id: crypto.randomUUID(),
      kind: 'free' as const,
      label: 'ランダム取り込み',
      lines: [...words],
    }]
    const entry: Poem = {
      id: crypto.randomUUID(),
      title: '', sections: initSections, status: 'draft',
      source_corpus_ids: [], random_words: [...words],
      note: 'ランダム流し場から取り込み',
      created_at: now, updated_at: now,
    }
    await createPoemFlow(setPoems, idToken, entry, {
      sections: initSections,
      random_words: words,
      note: 'ランダム流し場から取り込み',
    })
  }, [idToken])

  return {
    poems,
    handlePoemCreate,
    handlePoemUpdate,
    handlePoemRemove,
    handleMergeCorpusToPoem,
    handleMergePoems,
    handlePromoteToFairCopy,
    handleSendPoolToPoem,
  }
}
