'use client'

// BPM / Key / 旋法 / ランダム度 の音楽パラメタ設定 UI

import { memo } from 'react'
import * as s from './styles'

interface Props {
  bpm: string
  musicKey: string
  mode: string
  randomLevel: number
  onBpmChange: (v: string) => void
  onKeyChange: (v: string) => void
  onModeChange: (v: string) => void
  onRandomChange: (v: number) => void
}

const RANDOM_LABELS = ['規則', '標準', '揺らぎ', '自由', '奔放']
const KEYS = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B']

function MusicSettings({
  bpm, musicKey, mode, randomLevel,
  onBpmChange, onKeyChange, onModeChange, onRandomChange,
}: Props) {
  return (
    <div style={s.settingsRow}>
      <label style={s.settingLbl}>
        テンポ
        <select value={bpm} onChange={e => onBpmChange(e.target.value)} style={s.settingSel}>
          <option value="auto">自動</option>
          <option value="60">60 BPM</option>
          <option value="80">80 BPM</option>
          <option value="100">100 BPM</option>
          <option value="120">120 BPM</option>
          <option value="140">140 BPM</option>
        </select>
      </label>
      <label style={s.settingLbl}>
        キー
        <select value={musicKey} onChange={e => onKeyChange(e.target.value)} style={s.settingSel}>
          <option value="auto">自動</option>
          {KEYS.map(k => (
            <option key={k} value={k}>{k}</option>
          ))}
        </select>
      </label>
      <label style={s.settingLbl}>
        旋法
        <select value={mode} onChange={e => onModeChange(e.target.value)} style={s.settingSel}>
          <option value="auto">自動</option>
          <option value="major">長調</option>
          <option value="minor">短調</option>
          <option value="pentatonic">ペンタ（5 音）</option>
          <option value="in">陰旋法（日本短調系）</option>
          <option value="yo">陽旋法（日本長調系）</option>
          <option value="dorian">ドリアン</option>
        </select>
      </label>
      <label style={s.settingLbl}>
        ランダム度
        <input type="range" min={0} max={4} step={1} value={randomLevel}
          onChange={e => onRandomChange(Number(e.target.value))}
          style={s.rangeSel}
          title="0 規則的 / 1 標準 / 2 揺らぎ / 3 自由 / 4 アバンギャルド" />
        <span style={s.rangeVal}>{RANDOM_LABELS[randomLevel]}</span>
      </label>
    </div>
  )
}

export default memo(MusicSettings)
