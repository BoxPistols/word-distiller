'use client'

// mode タブ nav — ゴール (歌集 = 製本完成品) を最左に配置し作品化を視覚的に強調

import { memo } from 'react'
import type { CSSProperties } from 'react'

export type Mode =
  | 'anthology' | 'poems' | 'compose' | 'video'
  | 'corpus' | 'distill' | 'random' | 'help'

interface TabDef {
  id: Mode
  label: string
  hint: string
}

export const MODE_TABS: TabDef[] = [
  { id: 'anthology', label: '歌集',     hint: '完成品を通読' },
  { id: 'poems',     label: '組詩',     hint: '清書・推敲' },
  { id: 'compose',   label: '作曲',     hint: '歌詞→旋律' },
  { id: 'video',     label: '映像',     hint: '歌詞→朝霧' },
  { id: 'corpus',    label: 'コーパス', hint: '採用断片' },
  { id: 'distill',   label: '蒸留',     hint: '断片を生成' },
  { id: 'random',    label: 'ランダム', hint: '流し場' },
  { id: 'help',      label: '使い方',   hint: 'ヘルプ' },
]

interface Props {
  mode: Mode
  onChange: (mode: Mode) => void
}

function ModeTabs({ mode, onChange }: Props) {
  return (
    <nav style={tabBar} role="tablist" aria-label="モード切替">
      {MODE_TABS.map(t => {
        const active = mode === t.id
        return (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            aria-selected={active}
            aria-controls={`panel-${t.id}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(t.id)}
            style={{ ...tabBtn, ...(active ? tabBtnActive : {}) }}
            title={t.hint}
          >
            <span style={tabLabel}>{t.label}</span>
            <span style={tabHint}>{t.hint}</span>
          </button>
        )
      })}
    </nav>
  )
}

export default memo(ModeTabs)

const tabBar: CSSProperties = { display: 'flex', gap: 0, borderBottom: '1px solid var(--border)',
  paddingTop: 18, overflowX: 'auto' }
const tabBtn: CSSProperties = {
  background: 'transparent',
  borderTopWidth: 0, borderRightWidth: 0, borderLeftWidth: 0, borderBottomWidth: 2,
  borderStyle: 'solid',
  // shorthand と longhand 混在を避けるため 4 辺別々に色指定（active 時の borderBottomColor 上書きで警告が出るのを防ぐ）
  borderTopColor: 'transparent', borderRightColor: 'transparent',
  borderLeftColor: 'transparent', borderBottomColor: 'transparent',
  color: 'rgba(255,255,255,.45)', cursor: 'pointer',
  padding: '12px 18px', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3,
  fontFamily: 'var(--mono)', minWidth: 80, transition: 'color .15s',
}
const tabBtnActive: CSSProperties = {
  color: 'var(--bright)',
  borderBottomColor: 'var(--acc)',
}
const tabLabel: CSSProperties = { fontSize: 13, letterSpacing: '.3em' }
const tabHint: CSSProperties = { fontSize: 12, letterSpacing: '.1em', color: 'rgba(255,255,255,.3)' }
