'use client'

// 映像モード: スタイル / 密度 / 速度 のラジオ的トグル UI

import { memo } from 'react'
import {
  DENSITY_LABELS, SPEED_LABELS, STYLE_LABELS,
  type VizDensity, type VizSpeed, type VizStyle,
} from '@/lib/viz/particles'
import * as s from './styles'

interface Props {
  style: VizStyle
  density: VizDensity
  speed: VizSpeed
  onStyleChange: (v: VizStyle) => void
  onDensityChange: (v: VizDensity) => void
  onSpeedChange: (v: VizSpeed) => void
}

function VizControls({
  style, density, speed,
  onStyleChange, onDensityChange, onSpeedChange,
}: Props) {
  return (
    <div style={s.ctrlRow}>
      <div style={s.ctrlGroup}>
        <span style={s.ctrlLbl}>スタイル</span>
        {(['mist', 'rain', 'snow', 'chars'] as VizStyle[]).map(v => (
          <button key={v} onClick={() => onStyleChange(v)}
            style={{ ...s.optBtn, ...(style === v ? s.optBtnOn : {}) }}>
            {STYLE_LABELS[v]}
          </button>
        ))}
      </div>
      <div style={s.ctrlGroup}>
        <span style={s.ctrlLbl}>密度</span>
        {(['low', 'normal', 'high'] as VizDensity[]).map(v => (
          <button key={v} onClick={() => onDensityChange(v)}
            style={{ ...s.optBtn, ...(density === v ? s.optBtnOn : {}) }}>
            {DENSITY_LABELS[v]}
          </button>
        ))}
      </div>
      <div style={s.ctrlGroup}>
        <span style={s.ctrlLbl}>速度</span>
        {(['slow', 'normal', 'fast'] as VizSpeed[]).map(v => (
          <button key={v} onClick={() => onSpeedChange(v)}
            style={{ ...s.optBtn, ...(speed === v ? s.optBtnOn : {}) }}>
            {SPEED_LABELS[v]}
          </button>
        ))}
      </div>
    </div>
  )
}

export default memo(VizControls)
