'use client'

// ランダム生成モード: 「意味を持たせない＝詩的」を体現する流し場
// AI/サーバー/Firebase 不要。固定辞書から純クライアント抽出。
// 採用/却下なし — ただ流れる場（流れた語は履歴として溜まる、コピー可能）。
// 抽出ロジックは lib/random-pick.ts に分離

import { useEffect, useRef, useState } from 'react'
import {
  LEVEL_LABELS, SPEED_INTERVALS, SPEED_LABELS,
  makeAssocState, pickByLevel, type AssocState,
} from '@/lib/random-pick'
import * as s from './styles'

const MAX_WORDS = 32   // 流す場の同時表示上限
const MAX_POOL  = 500  // 履歴の保持上限（古いものから捨てる）

interface RandomWordProps {
  onSendToPoem?: (words: string[]) => void
}

export default function RandomWord({ onSendToPoem }: RandomWordProps = {}) {
  const [running, setRunning]   = useState(false)
  const [speedIdx, setSpeedIdx] = useState(1)
  const [levelIdx, setLevelIdx] = useState(0)
  const [words, setWords]       = useState<string[]>([])
  const [pool, setPool]         = useState<string[]>([])
  const [copied, setCopied]     = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const assocRef = useRef<AssocState>(makeAssocState())

  // 無意味度を切り替えたら連想モードの state はリセット
  useEffect(() => {
    assocRef.current = makeAssocState()
  }, [levelIdx])

  useEffect(() => {
    if (!running) {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
      return
    }
    const interval = SPEED_INTERVALS[speedIdx]
    timerRef.current = setInterval(() => {
      const w = pickByLevel(levelIdx, assocRef.current)
      setWords(prev => [w, ...prev].slice(0, MAX_WORDS))
      setPool(prev => [...prev, w].slice(-MAX_POOL))
    }, interval)
    return () => {
      if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    }
  }, [running, speedIdx, levelIdx])

  const handleClear     = () => setWords([])
  const handleClearPool = () => setPool([])
  const handleCopy = async () => {
    if (!pool.length) return
    try {
      await navigator.clipboard.writeText(pool.join('\n'))
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {}
  }

  return (
    <section style={s.sec}>
      <div style={s.lbl}>ランダム　——　ただ流れる</div>

      {/* 流れる場 */}
      <div style={s.field}>
        {words.length === 0 ? (
          <div style={s.empty}>——</div>
        ) : (
          words.map((w, i) => (
            <span key={`${i}-${w}`} style={s.wordStyle(i, words.length)}>{w}</span>
          ))
        )}
      </div>

      {/* 操作: 再生 / 停止 / 流れる場のクリア */}
      <div style={s.btnRow}>
        <button onClick={() => setRunning(r => !r)} style={running ? s.stopBtn : s.playBtn}>
          {running ? '停止' : '再生'}
        </button>
        <button onClick={handleClear} style={s.clearBtn} disabled={words.length === 0}>
          流す場を消す
        </button>
      </div>

      {/* 速度 */}
      <div style={s.ctrlRow}>
        <span style={s.ctrlLbl}>速度</span>
        <input type="range" min={0} max={2} step={1} value={speedIdx}
          onChange={e => setSpeedIdx(+e.target.value)}
          style={{ flex: 1, accentColor: 'var(--acc)', cursor: 'pointer' }} />
        <span style={s.ctrlDesc}>{SPEED_LABELS[speedIdx]}</span>
      </div>

      {/* 無意味度 */}
      <div style={s.ctrlRow}>
        <span style={s.ctrlLbl}>無意味度</span>
        <input type="range" min={0} max={4} step={1} value={levelIdx}
          onChange={e => setLevelIdx(+e.target.value)}
          style={{ flex: 1, accentColor: 'var(--acc)', cursor: 'pointer' }} />
        <span style={s.ctrlDesc}>{LEVEL_LABELS[levelIdx]}</span>
      </div>

      {/* 溜まった言葉 — 流れた語の履歴 */}
      <div style={s.poolHead}>
        <span style={s.lbl}>溜まった言葉</span>
        <span style={s.poolCount}>{pool.length}　/ {MAX_POOL}</span>
      </div>
      <div style={s.poolField}>
        {pool.length === 0 ? (
          <div style={s.empty}>——</div>
        ) : (
          pool.map((w, i) => <span key={`${i}-${w}`}>{w}</span>)
        )}
      </div>
      <div style={s.btnRow}>
        <button onClick={handleCopy} style={s.copyBtn} disabled={!pool.length}>
          {copied ? 'コピーした' : 'コピー'}
        </button>
        {onSendToPoem && (
          <button onClick={() => onSendToPoem(pool)} style={s.sendBtn} disabled={!pool.length}>
            組詩に送る
          </button>
        )}
        <button onClick={handleClearPool} style={s.clearBtn} disabled={!pool.length}>
          溜まりを消す
        </button>
      </div>
    </section>
  )
}
