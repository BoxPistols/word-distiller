// Poems コンポーネント群で共有する純粋関数
// UUID 生成 / 行集計 / セクションラベル / 書き出しフォーマッタ / シャッフル / 重複削除

import { POEM_SECTION_KIND_LABELS, POEM_STATUS_LABELS } from '@/lib/types'
import type { Poem, PoemSection } from '@/lib/types'
import { normalizeText } from '@/lib/dedupe'
import { concreteNouns } from '@/lib/random-words'

export function newId(): string {
  return typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random()}`
}

export function pickRandomWord(): string {
  return concreteNouns[Math.floor(Math.random() * concreteNouns.length)]
}

export function totalLineCount(p: Poem): number {
  return p.sections.reduce((acc, s) => acc + s.lines.length, 0)
}

export function firstNonEmptyLine(p: Poem): string {
  for (const s of p.sections) for (const l of s.lines) if (l) return l
  return ''
}

export function sectionLabel(s: PoemSection): string {
  return s.label || POEM_SECTION_KIND_LABELS[s.kind]
}

// リスト行で全セクションのラベルを 1 行に要約
export function summarizeSections(p: Poem): string {
  if (p.sections.length === 0) return ''
  const labels = p.sections.map(sectionLabel)
  if (labels.length <= 4) return labels.join('　/　')
  return labels.slice(0, 3).join('　/　') + `　/　他 ${labels.length - 3} 部`
}

export function formatPoemAsText(p: Poem): string {
  const parts: string[] = []
  if (p.title) parts.push(`【${p.title}】`, '')
  for (const s of p.sections) {
    parts.push(`【${sectionLabel(s)}】`)
    parts.push(...s.lines)
    parts.push('')
  }
  return parts.join('\n').replace(/\n+$/, '')
}

export function formatPoemAsMarkdown(p: Poem): string {
  const parts: string[] = []
  if (p.title) parts.push(`# ${p.title}`, '')
  for (const s of p.sections) {
    parts.push(`## ${sectionLabel(s)}`, '')
    for (const l of s.lines) parts.push(l ? `> ${l}` : '>')
    parts.push('')
  }
  parts.push('---',
    `status: ${POEM_STATUS_LABELS[p.status]}`,
    `created_at: ${p.created_at}`,
    `updated_at: ${p.updated_at}`)
  return parts.join('\n')
}

// Fisher–Yates シャッフル（非破壊）
export function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 各セクション内の重複行を 1 件残して削除（空行は対象外）
export function dedupeSectionsScoped(sections: PoemSection[]): PoemSection[] {
  return sections.map(s => {
    const seen = new Set<string>()
    const lines = s.lines.filter(l => {
      const k = normalizeText(l)
      if (!k) return true
      if (seen.has(k)) return false
      seen.add(k); return true
    })
    return { ...s, lines }
  })
}

// 組詩全体で重複行を 1 件残して削除（先に現れた行を残す）
export function dedupeSectionsGlobal(sections: PoemSection[]): PoemSection[] {
  const seen = new Set<string>()
  return sections.map(s => {
    const lines = s.lines.filter(l => {
      const k = normalizeText(l)
      if (!k) return true
      if (seen.has(k)) return false
      seen.add(k); return true
    })
    return { ...s, lines }
  })
}

export function countLines(sections: PoemSection[]): number {
  return sections.reduce((n, s) => n + s.lines.length, 0)
}
