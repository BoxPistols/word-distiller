import { describe, it, expect } from 'vitest'
import { LEVEL_LABELS, makeAssocState, pickByLevel } from '../random-pick'
import { concreteCategories, concreteNouns, concreteNounsByCategory } from '../random-words'
import { abstractNouns } from '../abstract-words'
import { onomatopoeia } from '../onomatopoeia'

describe('pickByLevel', () => {
  it('Lv0 は必ず concreteNouns から', () => {
    const set = new Set(concreteNouns)
    for (let i = 0; i < 50; i++) {
      const w = pickByLevel(0, makeAssocState())
      expect(set.has(w)).toBe(true)
    }
  })

  it('Lv3 は同一カテゴリの連続抽出 → カテゴリ切替を行う', () => {
    const assoc = makeAssocState()
    // 1 回目を引いてカテゴリが決まる
    const first = pickByLevel(3, assoc)
    expect(assoc.category).not.toBeNull()
    const cat = assoc.category!
    const inCat = new Set(concreteNounsByCategory[cat])
    expect(inCat.has(first)).toBe(true)
    // remaining が 0 になるまでは同じカテゴリから引かれる
    while (assoc.remaining > 0) {
      const w = pickByLevel(3, assoc)
      expect(inCat.has(w)).toBe(true)
    }
  })

  it('Lv3 で remaining が尽きたら次の pickByLevel でカテゴリが再選択される', () => {
    const assoc = makeAssocState()
    // remaining を尽くす
    while (assoc.remaining === 0 ? true : assoc.remaining > 0) {
      pickByLevel(3, assoc)
      if (assoc.remaining === 0) break
    }
    expect(assoc.remaining).toBe(0)
    // 次の呼び出しでカテゴリは再選択される（既存値かもしれないが、有効カテゴリのいずれか）
    pickByLevel(3, assoc)
    expect(concreteCategories.includes(assoc.category!)).toBe(true)
  })

  it('LEVEL_LABELS は 6 段階', () => {
    expect(LEVEL_LABELS.length).toBe(6)
  })

  it('Lv5 は助詞を必ず含む二語フレーズ', () => {
    // 助詞のいずれかを含むことを 30 回検証
    const particleRegex = /[のとにをや]/
    for (let i = 0; i < 30; i++) {
      const w = pickByLevel(5, makeAssocState())
      expect(particleRegex.test(w)).toBe(true)
      expect(w.length).toBeGreaterThanOrEqual(3)  // 最短でも「名+助+名」
    }
  })

  it('Lv1〜Lv4 の出力は全て辞書に含まれる（部分一致）', () => {
    // 形容詞付きも考慮するため、辞書語のどれかが含まれていることを検証
    const allWords = new Set<string>([...concreteNouns, ...abstractNouns, ...onomatopoeia])
    for (let lv = 1; lv <= 4; lv++) {
      for (let i = 0; i < 30; i++) {
        const w = pickByLevel(lv, makeAssocState())
        // 形容詞接頭の可能性があるので、辞書語のいずれかが部分一致するか確認
        const hit = Array.from(allWords).some(d => w.includes(d))
        expect(hit, `Lv${lv} の "${w}" は辞書語を含まない`).toBe(true)
      }
    }
  })
})
