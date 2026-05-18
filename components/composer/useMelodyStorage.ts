'use client'

// メロディの localStorage 自動保存・呼び出し hook
// キー: `d_melody_{poemId}_{sectionId}` に Melody JSON を保存。
// poemId/sectionId が空の組み合わせのときは何もしない（メロディ生成不可な状態）

import { useEffect, useState } from 'react'
import type { Melody } from '@/app/api/compose/route'

export interface UseMelodyStorageResult {
  melody: Melody | null
  setMelody: (m: Melody | null) => void
  clearMelody: () => void
}

export function useMelodyStorage(poemId: string, sectionId: string): UseMelodyStorageResult {
  const [melody, setMelody] = useState<Melody | null>(null)
  const storageKey = poemId && sectionId ? `d_melody_${poemId}_${sectionId}` : ''

  // セクション切替時に該当キーから読み込む（破損 / 未保存時は null）
  useEffect(() => {
    if (typeof window === 'undefined' || !storageKey) { setMelody(null); return }
    const saved = localStorage.getItem(storageKey)
    if (saved) {
      try {
        setMelody(JSON.parse(saved) as Melody)
        return
      } catch { /* 破損時は無視 */ }
    }
    setMelody(null)
  }, [storageKey])

  // melody が更新されたら自動保存
  useEffect(() => {
    if (typeof window === 'undefined' || !storageKey) return
    if (melody) {
      try { localStorage.setItem(storageKey, JSON.stringify(melody)) } catch {}
    }
  }, [melody, storageKey])

  const clearMelody = () => {
    if (typeof window !== 'undefined' && storageKey) {
      localStorage.removeItem(storageKey)
    }
    setMelody(null)
  }

  return { melody, setMelody, clearMelody }
}
