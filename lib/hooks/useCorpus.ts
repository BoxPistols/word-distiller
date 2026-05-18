'use client'

// corpus の購読 + CRUD（楽観的更新 → Firestore Admin API → 失敗時ロールバック）
// 未ログイン時は localStorage のみ、ログイン時は onSnapshot listener、ルール失敗時は API fallback

import { useCallback, useEffect, useState } from 'react'
import { subscribeCorpus } from '@/lib/sync'
import type { CorpusItem } from '@/lib/types'

const CORPUS_KEY = 'd_corpus'

export type SyncState = 'unknown' | 'db' | 'local'

function loadCorpus(): CorpusItem[] {
  try { return JSON.parse(localStorage.getItem(CORPUS_KEY) || '[]') }
  catch { return [] }
}

function saveCorpus(items: CorpusItem[]) {
  localStorage.setItem(CORPUS_KEY, JSON.stringify(items))
}

interface AuthState {
  uid: string | null
  idToken: string | null
  authLoading: boolean
}

interface UpdatePatch {
  text?: string
  verdict?: 'accepted' | 'rejected'
  reason?: string
  tags?: string[]
}

export interface UseCorpusResult {
  corpus: CorpusItem[]
  syncState: SyncState
  handleVerdict: (item: Omit<CorpusItem, 'id' | 'created_at'>) => Promise<void>
  handleUpdate: (id: string, patch: UpdatePatch) => Promise<void>
  handleRemove: (id: string) => Promise<void>
}

export function useCorpus({ uid, idToken, authLoading }: AuthState): UseCorpusResult {
  const [corpus, setCorpus] = useState<CorpusItem[]>([])
  const [syncState, setSyncState] = useState<SyncState>('unknown')

  // 認証状態に応じて corpus を購読
  // 未ログイン: localStorage のみ
  // ログイン済み: onSnapshot を試行、ルール未デプロイ等で失敗したら既存 API fetch にフォールバック
  useEffect(() => {
    if (authLoading) return
    if (!uid || !idToken) {
      setCorpus(loadCorpus())
      setSyncState('local')
      return
    }
    const fetchViaApi = async () => {
      try {
        const res = await fetch('/api/corpus', { headers: { Authorization: `Bearer ${idToken}` } })
        if (res.ok) {
          const data = await res.json() as CorpusItem[] | { error: string }
          if (Array.isArray(data)) {
            setCorpus(data); saveCorpus(data); setSyncState('db')
            return
          }
        }
      } catch {}
      setCorpus(loadCorpus()); setSyncState('local')
    }
    const unsub = subscribeCorpus(uid, items => {
      setCorpus(items); saveCorpus(items); setSyncState('db')
    }, {
      onError: () => { fetchViaApi() },
    })
    return () => unsub()
  }, [uid, idToken, authLoading])

  // 判定 → 楽観的更新 → ログイン中のみDB保存 → 成功時にFirestore IDで置換
  const handleVerdict = useCallback(async (item: Omit<CorpusItem, 'id' | 'created_at'>) => {
    const tempId = crypto.randomUUID()
    const entry: CorpusItem = {
      ...item,
      id: tempId,
      created_at: new Date().toISOString(),
    }
    setCorpus(prev => {
      const next = [entry, ...prev]
      saveCorpus(next)
      return next
    })
    if (!idToken) return  // 未ログイン: localStorage のみで完結
    try {
      const res = await fetch('/api/corpus', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(item),
      })
      if (res.ok) {
        const saved = await res.json() as CorpusItem
        setCorpus(prev => {
          const next = prev.map(c => c.id === tempId ? saved : c)
          saveCorpus(next)
          return next
        })
      }
    } catch {}
  }, [idToken])

  // 部分更新 → 楽観的更新 → ログイン中のみDB更新 → 失敗時は復元
  const handleUpdate = useCallback(async (id: string, patch: UpdatePatch) => {
    let prevCorpus: CorpusItem[] = []
    setCorpus(prev => {
      prevCorpus = prev
      const next = prev.map(c => c.id === id ? { ...c, ...patch } : c)
      saveCorpus(next)
      return next
    })
    if (!idToken) return
    try {
      const res = await fetch(`/api/corpus/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(patch),
      })
      if (res.ok) {
        const updated = await res.json() as CorpusItem
        setCorpus(prev => {
          const next = prev.map(c => c.id === id ? updated : c)
          saveCorpus(next)
          return next
        })
      } else if (syncState === 'db') {
        setCorpus(prevCorpus); saveCorpus(prevCorpus)
      }
    } catch {
      if (syncState === 'db') {
        setCorpus(prevCorpus); saveCorpus(prevCorpus)
      }
    }
  }, [idToken, syncState])

  // 削除 → 楽観的削除 → ログイン中のみDB削除 → 失敗時は復元
  const handleRemove = useCallback(async (id: string) => {
    let prevCorpus: CorpusItem[] = []
    setCorpus(prev => {
      prevCorpus = prev
      const next = prev.filter(c => c.id !== id)
      saveCorpus(next)
      return next
    })
    if (!idToken) return
    try {
      const res = await fetch(`/api/corpus/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${idToken}` },
      })
      if (!res.ok && syncState === 'db') {
        setCorpus(prevCorpus)
        saveCorpus(prevCorpus)
      }
    } catch {
      if (syncState === 'db') {
        setCorpus(prevCorpus)
        saveCorpus(prevCorpus)
      }
    }
  }, [idToken, syncState])

  return { corpus, syncState, handleVerdict, handleUpdate, handleRemove }
}
