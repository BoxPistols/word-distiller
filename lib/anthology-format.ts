// 歌集 (Anthology) で使う書き出しフォーマッタと TTS 用テキスト整形

import { POEM_SECTION_KIND_LABELS, POEM_STATUS_LABELS } from './types'
import type { Poem, PoemSection } from './types'

export type AnthologyFilter = 'bound' | 'fair_copy_or_above' | 'all'

export const ANTHOLOGY_FILTER_LABELS: Record<AnthologyFilter, string> = {
  bound: '製本版のみ',
  fair_copy_or_above: '清書以上',
  all: '全て',
}

export function sectionLabel(s: PoemSection): string {
  return s.label || POEM_SECTION_KIND_LABELS[s.kind]
}

export function passesAnthologyFilter(p: Poem, mode: AnthologyFilter): boolean {
  if (mode === 'all') return true
  if (mode === 'bound') return p.status === 'bound'
  return p.status === 'bound' || p.status === 'fair_copy'
}

export function formatAnthologyAsText(poems: Poem[]): string {
  return poems.map(p => {
    const head = `【${p.title || '無題'}】（${POEM_STATUS_LABELS[p.status]}）`
    const body = p.sections.map(s =>
      `【${sectionLabel(s)}】\n${s.lines.join('\n')}`
    ).join('\n\n')
    return `${head}\n\n${body}`
  }).join('\n\n────────\n\n')
}

export function formatAnthologyAsMarkdown(poems: Poem[]): string {
  const blocks: string[] = []
  for (const p of poems) {
    const lines: string[] = []
    lines.push(`# ${p.title || '無題'}`, '')
    lines.push(`*${POEM_STATUS_LABELS[p.status]}*`, '')
    for (const s of p.sections) {
      lines.push(`## ${sectionLabel(s)}`, '')
      for (const l of s.lines) lines.push(l ? `> ${l}` : '>')
      lines.push('')
    }
    blocks.push(lines.join('\n'))
  }
  return blocks.join('\n---\n\n')
}

export function poemToSpeechText(p: Poem): string {
  return p.sections
    .filter(s => s.lines.some(l => l.trim()))
    .map(s => `${sectionLabel(s)}。${s.lines.filter(l => l.trim()).join('、')}。`)
    .join('　　')
}
