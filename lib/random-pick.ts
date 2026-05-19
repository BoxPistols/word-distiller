// ランダム生成モードの語抽出ロジック。レベル別に固定辞書から純クライアントで抽出。
// AI/サーバー/Firebase 不要。

import { concreteCategories, concreteNouns, concreteNounsByCategory } from './random-words'
import { abstractNouns, adjectives } from './abstract-words'
import { onomatopoeia } from './onomatopoeia'
import type { ConcreteCategory } from './random-words'

export const SPEED_LABELS = ['遅', '中', '速'] as const
export const SPEED_INTERVALS = [2000, 800, 250] as const // ms

// Lv0: 純無作為（具体名詞フラット）
// Lv1: ほぼ無作為（稀に抽象/オノマトペ）
// Lv2: 中庸（具体・抽象同等、オノマトペ少々）
// Lv3: 連想（同カテゴリ連続）
// Lv4: 詩寄り（形容詞 + 名詞、オノマトペ単独可）
// Lv5: 連結（「形容詞+名詞 の 形容詞+名詞」式の二語連結フレーズ）
export const LEVEL_LABELS = ['純ランダム', 'ほぼランダム', '中庸', '連想', '詩寄り', '連結'] as const

// Lv5 で連結に使う助詞群
const PARTICLES = ['の', 'と', 'に', 'を', 'や'] as const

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

// 名詞 1 つ（具体/抽象 50/50 + 10% オノマトペ）
function pickNoun(): string {
  const r = Math.random()
  if (r < 0.10) return pick(onomatopoeia)
  return Math.random() < 0.5 ? pick(abstractNouns) : pick(concreteNouns)
}

// 形容詞 + 名詞 の単一フレーズ
function pickAdjNoun(): string {
  return pick(adjectives) + pickNoun()
}

export function pickByLevel(level: number, assoc: AssocState): string {
  if (level <= 0) return pick(concreteNouns)
  if (level === 1) {
    const r = Math.random()
    if (r < 0.05) return pick(onomatopoeia)
    if (r < 0.15) return pick(abstractNouns)
    return pick(concreteNouns)
  }
  if (level === 2) {
    const r = Math.random()
    if (r < 0.10) return pick(onomatopoeia)
    return r < 0.55 ? pick(abstractNouns) : pick(concreteNouns)
  }
  if (level === 3) {
    if (assoc.remaining <= 0 || !assoc.category) {
      assoc.category = pick(concreteCategories)
      assoc.remaining = 2 + Math.floor(Math.random() * 3)  // 2〜4
    }
    assoc.remaining--
    return pick(concreteNounsByCategory[assoc.category])
  }
  if (level === 4) {
    // Lv4: 詩寄り — 15% オノマトペ単独、45% で「形容詞+名詞」、40% で名詞単体
    const r = Math.random()
    if (r < 0.15) return pick(onomatopoeia)
    if (r < 0.60) return pickAdjNoun()
    return pickNoun()
  }
  // Lv5: 連結 — 「形容詞+名詞 助詞 形容詞+名詞」式の二語フレーズ
  // 25% は片側を裸名詞に落として単調さを避ける
  const left  = Math.random() < 0.75 ? pickAdjNoun() : pickNoun()
  const right = Math.random() < 0.75 ? pickAdjNoun() : pickNoun()
  return `${left}${pick(PARTICLES)}${right}`
}
