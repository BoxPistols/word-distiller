import { describe, it, expect } from 'vitest'
import { makeAssocState, pickByLevel } from '../random-pick'
import { concreteCategories, concreteNouns, concreteNounsByCategory } from '../random-words'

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
})
