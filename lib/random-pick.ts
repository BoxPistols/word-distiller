// ランダム生成モードの語抽出ロジック。レベル別に固定辞書から純クライアントで抽出。
// AI/サーバー/Firebase 不要。

import { concreteCategories, concreteNouns, concreteNounsByCategory } from './random-words'
import { abstractNouns, adjectives } from './abstract-words'
import type { ConcreteCategory } from './random-words'

export const SPEED_LABELS = ['遅', '中', '速'] as const
export const SPEED_INTERVALS = [2000, 800, 250] as const // ms

export const LEVEL_LABELS = ['純ランダム', 'ほぼランダム', '中庸', '連想', '詩寄り'] as const

// Lv3 の連想モード用 — 同じカテゴリから連続して 2〜4 個引き続け、その後カテゴリを切り替える
export interface AssocState {
  category: ConcreteCategory | null
  remaining: number
}

export function makeAssocState(): AssocState {
  return { category: null, remaining: 0 }
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function pickByLevel(level: number, assoc: AssocState): string {
  if (level <= 0) return pick(concreteNouns)
  if (level === 1) return Math.random() < 0.10 ? pick(abstractNouns) : pick(concreteNouns)
  if (level === 2) return Math.random() < 0.50 ? pick(abstractNouns) : pick(concreteNouns)
  if (level === 3) {
    if (assoc.remaining <= 0 || !assoc.category) {
      assoc.category = pick(concreteCategories)
      assoc.remaining = 2 + Math.floor(Math.random() * 3)  // 2〜4
    }
    assoc.remaining--
    return pick(concreteNounsByCategory[assoc.category])
  }
  // Lv4: 詩寄り — 40% で「形容詞+名詞」、60% で名詞単体（具体/抽象 50/50）
  const noun = Math.random() < 0.5 ? pick(abstractNouns) : pick(concreteNouns)
  return Math.random() < 0.40 ? pick(adjectives) + noun : noun
}
