'use client'

// Tone.js を使った melody 再生 hook。
// - Tone は client only で dynamic import。初回 play で AudioContext を unlock
// - synth/bass/pad は play() の度に生成し直す（過去 dispose 残留や接続切れの無音化を避ける）
// - stop() は setTimeout を全 clear + releaseAll + Draw/Transport cancel まで一気に
// - playing は ref と state の両方で管理（stale closure で stopBtn が効かない問題対策）

import { useEffect, useRef, useState } from 'react'
import type { Melody } from '@/app/api/compose/route'
import { transposePitch } from '@/lib/pitch'

type ToneNS = typeof import('tone')

export interface UseTonePlayerResult {
  playing: boolean
  activeIdx: number          // ハイライト中のリードノート index（-1 で未再生）
  play: (melody: Melody, randomLevel: number) => Promise<void>
  stop: () => void
  resetActive: () => void    // セクション切替時に呼ぶ
}

export function useTonePlayer(): UseTonePlayerResult {
  const [playing, setPlaying]   = useState(false)
  const [activeIdx, setActiveIdx] = useState(-1)

  const toneRef     = useRef<ToneNS | null>(null)
  const synthRef    = useRef<InstanceType<ToneNS['PolySynth']> | null>(null)   // リード旋律
  const bassRef     = useRef<InstanceType<ToneNS['Synth']> | null>(null)        // ベース（単音）
  const padRef      = useRef<InstanceType<ToneNS['PolySynth']> | null>(null)    // コード（和音）
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([])
  // playing の最新値を ref で同期（stale closure 対策、停止ボタン即応性）
  const playingRef  = useRef(false)
  useEffect(() => { playingRef.current = playing }, [playing])

  // unmount で synth を完全に dispose（scheduled note の停止と内部接続解放）
  // AudioContext (Tone.context) は close しない — ブラウザ singleton として再マウントで再利用
  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach(clearTimeout)
      timeoutsRef.current = []
      synthRef.current?.releaseAll()
      synthRef.current?.dispose()
      synthRef.current = null
      bassRef.current?.dispose()
      bassRef.current = null
      padRef.current?.releaseAll()
      padRef.current?.dispose()
      padRef.current = null
    }
  }, [])

  const stop = () => {
    // 1) スケジュール済み setTimeout を全キャンセル → 未来の triggerAttackRelease 呼び出しが止まる
    timeoutsRef.current.forEach(clearTimeout)
    timeoutsRef.current = []
    // 2) 既に発音中のノートを release（synth は維持して次回再利用）
    try { synthRef.current?.releaseAll() } catch {}
    try { bassRef.current?.triggerRelease() } catch {}
    try { padRef.current?.releaseAll() } catch {}
    // 3) Tone.Draw / Transport の予約も保険でクリア
    try { toneRef.current?.Draw.cancel() } catch {}
    try { toneRef.current?.Transport.stop() } catch {}
    try { toneRef.current?.Transport.cancel() } catch {}
    // 4) ref 即時 + state 反映
    playingRef.current = false
    setPlaying(false)
    setActiveIdx(-1)
  }

  const play = async (melody: Melody, randomLevel: number) => {
    // ref で即時判定（state の非同期更新で止まらない問題の対策）
    if (playingRef.current) { stop(); return }
    playingRef.current = true
    setPlaying(true); setActiveIdx(-1)

    if (!toneRef.current) {
      toneRef.current = await import('tone')
    }
    const Tone = toneRef.current
    await Tone.start()  // 初回 user gesture で AudioContext unlock
    // タブ非アクティブで suspend に戻る場合の保険
    if (Tone.context.state !== 'running') {
      try { await Tone.context.resume() } catch {}
    }

    // synth は毎回新規生成。過去の dispose 残留や接続切れによる無音化を回避
    try { synthRef.current?.dispose() } catch {}
    try { bassRef.current?.dispose() } catch {}
    try { padRef.current?.dispose() } catch {}

    synthRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0.4, release: 0.4 },
    }).toDestination()
    synthRef.current.volume.value = -6

    bassRef.current = new Tone.Synth({
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.05, decay: 0.2, sustain: 0.5, release: 0.5 },
    }).toDestination()
    bassRef.current.volume.value = -10

    padRef.current = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'sine' },
      envelope: { attack: 0.3, decay: 0.3, sustain: 0.6, release: 0.8 },
    }).toDestination()
    padRef.current.volume.value = -16

    const synth = synthRef.current
    const bass  = bassRef.current
    const pad   = padRef.current

    // BPM を Tone.Transport に反映（Tone.Time の "8n" 等が melody.bpm 連動で正確に秒換算される）
    Tone.Transport.bpm.value = melody.bpm

    // ランダム度: 再生時の揺らぎ
    const jitterMs    = randomLevel * 12              // 0 / 12 / 24 / 36 / 48 ms
    const graceProb   = Math.max(0, randomLevel - 1) * 0.10
    const harmonyProb = Math.max(0, randomLevel - 2) * 0.18

    // setTimeout ベースで実時間スケジュール。triggerAttackRelease は引数なしで「今」発音
    // ハイライトは setActiveIdx を同コールバック内で更新（数十ms 差で実用上同期）
    let offsetSec = 0
    melody.notes.forEach((note, idx) => {
      const durSec = Tone.Time(note.duration).toSeconds()
      const jitter = (Math.random() - 0.5) * 2 * jitterMs
      const startMs = offsetSec * 1000 + jitter

      // 装飾音（前打音）
      if (graceProb > 0 && Math.random() < graceProb) {
        const gracePitch = transposePitch(note.pitch, Math.random() < 0.5 ? 1 : 2)
        timeoutsRef.current.push(setTimeout(() => {
          try { synth.triggerAttackRelease(gracePitch, '32n') } catch {}
        }, Math.max(0, startMs - 60)))
      }
      timeoutsRef.current.push(setTimeout(() => {
        try { synth.triggerAttackRelease(note.pitch, note.duration) } catch {}
        if (harmonyProb > 0 && Math.random() < harmonyProb) {
          const harmPitch = transposePitch(note.pitch, Math.random() < 0.5 ? 4 : 7)
          try { synth.triggerAttackRelease(harmPitch, note.duration) } catch {}
        }
        setActiveIdx(idx)
      }, startMs))
      offsetSec += durSec
    })

    // ベース
    let bassOffsetSec = 0
    if (melody.bass && melody.bass.length > 0) {
      melody.bass.forEach(b => {
        const durSec = Tone.Time(b.duration).toSeconds()
        const startMs = bassOffsetSec * 1000
        timeoutsRef.current.push(setTimeout(() => {
          try { bass.triggerAttackRelease(b.pitch, b.duration) } catch {}
        }, startMs))
        bassOffsetSec += durSec
      })
    }

    // コード（pad）
    let chordOffsetSec = 0
    if (melody.chords && melody.chords.length > 0) {
      melody.chords.forEach(c => {
        const durSec = Tone.Time(c.duration).toSeconds()
        const startMs = chordOffsetSec * 1000
        timeoutsRef.current.push(setTimeout(() => {
          try { pad.triggerAttackRelease(c.pitches, c.duration) } catch {}
        }, startMs))
        chordOffsetSec += durSec
      })
    }

    // 停止タイマー
    const totalSec = Math.max(offsetSec, bassOffsetSec, chordOffsetSec)
    timeoutsRef.current.push(setTimeout(() => {
      playingRef.current = false
      setPlaying(false)
      setActiveIdx(-1)
    }, totalSec * 1000 + 200))
  }

  const resetActive = () => setActiveIdx(-1)

  return { playing, activeIdx, play, stop, resetActive }
}
