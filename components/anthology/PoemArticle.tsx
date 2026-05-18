'use client'

// 歌集 1 件分の表示。再生中フラグが変わった item のみが再レンダーされるよう memo 化

import { memo } from 'react'
import { POEM_STATUS_LABELS } from '@/lib/types'
import type { Poem } from '@/lib/types'
import { sectionLabel } from '@/lib/anthology-format'
import * as s from './styles'

interface Props {
  poem: Poem
  isPlaying: boolean
  showDivider: boolean
}

function PoemArticle({ poem, isPlaying, showDivider }: Props) {
  return (
    <article style={{
      ...s.articleStyle,
      ...(isPlaying ? s.articlePlaying : {}),
    }}>
      <header style={s.poemHeader}>
        <h2 style={s.poemTitle}>{poem.title || '無題'}</h2>
        <span style={s.poemStatus}>{POEM_STATUS_LABELS[poem.status]}</span>
      </header>
      {poem.sections.map(sec => (
        <section key={sec.id} style={s.poemSection}>
          <h3 style={s.sectionHeading}>{sectionLabel(sec)}</h3>
          <div style={s.linesView}>
            {sec.lines.map((line, i) => (
              <div key={i} style={s.lineView}>{line || ' '}</div>
            ))}
          </div>
        </section>
      ))}
      {showDivider && <div style={s.divider} />}
    </article>
  )
}

export default memo(PoemArticle)
