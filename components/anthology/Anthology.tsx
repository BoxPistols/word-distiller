'use client'

// 集約 / 歌集 — 完成品の組詩を 1 ページに連続展示する読書モード
// ステータスフィルタ（製本版のみ / 清書以上 / 全て）で絞り込み、
// 全曲を Markdown / テキスト / JSON で一括書き出し、TTS で全曲連続再生
// フォーマッタは lib/anthology-format、1 件描画は PoemArticle (memo) に分離

import { useEffect, useMemo, useRef, useState } from 'react'
import type { Poem } from '@/lib/types'
import { getProvider, TTS_PROVIDER_LABELS } from '@/lib/tts'
import type { TtsProviderId, TtsVoice } from '@/lib/tts'
import { splitForTts } from '@/lib/tts/chunk'
import { TtsQueue } from '@/lib/tts/queue'
import { getVoicevoxUrl, setVoicevoxUrl } from '@/lib/tts/voicevox'
import {
  ANTHOLOGY_FILTER_LABELS,
  formatAnthologyAsMarkdown,
  formatAnthologyAsText,
  passesAnthologyFilter,
  poemToSpeechText,
  type AnthologyFilter,
} from '@/lib/anthology-format'
import PoemArticle from './PoemArticle'
import * as s from './styles'

interface Props {
  poems: Poem[]
  authToken?: string
}

export default function Anthology({ poems, authToken }: Props) {
  const [filter, setFilter]         = useState<AnthologyFilter>('fair_copy_or_above')
  const [exportType, setExportType] = useState<'text' | 'markdown' | 'json' | null>(null)

  // TTS — Phase 2: chunk 単位 queue + pause/resume + 進捗
  const [providerId, setProviderId] = useState<TtsProviderId>('browser')
  const [speakState, setSpeakState] = useState<'idle' | 'playing' | 'paused'>('idle')
  const [speakRate, setSpeakRate]   = useState(1.0)
  const [voices, setVoices]         = useState<TtsVoice[]>([])
  const [voiceId, setVoiceId]       = useState<string>('')
  const [byokKey, setByokKey]       = useState<string>('')
  const [vvUrl, setVvUrl]           = useState<string>('')
  const [speakError, setSpeakError] = useState<string | null>(null)
  const [nowPlaying, setNowPlaying] = useState<string | null>(null)
  const [chunkProgress, setChunkProgress] = useState<{ current: number; total: number } | null>(null)
  const queueRef = useRef<TtsQueue | null>(null)
  const provider = getProvider(providerId)

  const items = useMemo(() => poems.filter(p => passesAnthologyFilter(p, filter)), [poems, filter])

  useEffect(() => {
    if (typeof window === 'undefined') return
    setByokKey(localStorage.getItem('d_xai_key') || '')
    setVvUrl(getVoicevoxUrl())
  }, [])

  useEffect(() => {
    if (!provider.isAvailable()) { setVoices([]); return }
    let cancelled = false
    provider.getVoices().then(vs => { if (!cancelled) setVoices(vs) })
    return () => {
      cancelled = true
      queueRef.current?.stop()
      queueRef.current = null
      setSpeakState('idle'); setNowPlaying(null); setChunkProgress(null)
    }
  }, [providerId, provider])

  const handleExport = (type: 'text' | 'markdown' | 'json') => {
    if (items.length === 0) return
    let body: string
    if (type === 'json') body = JSON.stringify(items, null, 2)
    else if (type === 'markdown') body = formatAnthologyAsMarkdown(items)
    else body = formatAnthologyAsText(items)
    navigator.clipboard.writeText(body).catch(() => {})
    setExportType(type)
    setTimeout(() => setExportType(null), 1500)
  }

  // playing → pause、paused → resume、それ以外 → 新規開始（全曲を chunk 列に分割し queue へ）
  const handleSpeakAll = async () => {
    if (speakState === 'playing') {
      queueRef.current?.pause()
      setSpeakState('paused')
      return
    }
    if (speakState === 'paused') {
      setSpeakState('playing')
      await queueRef.current?.resume()
      return
    }
    if (items.length === 0) return

    // 全曲を chunk 列に展開。chunk → 元 poem の対応表も同時に作る
    const allChunks: string[] = []
    const chunkMap: { poemId: string }[] = []
    for (const p of items) {
      const text = poemToSpeechText(p)
      if (!text.trim()) continue
      const chunks = splitForTts(text)
      for (const c of chunks) {
        allChunks.push(c)
        chunkMap.push({ poemId: p.id })
      }
    }
    if (allChunks.length === 0) return

    setSpeakError(null)
    setSpeakState('playing')
    setChunkProgress({ current: 0, total: allChunks.length })

    const queue = new TtsQueue({
      chunks: allChunks,
      provider,
      speakOpts: {
        rate: speakRate,
        voiceId,
        authToken,
        byokKey: providerId === 'xai' ? byokKey : undefined,
      },
      onChunkStart: (idx) => {
        setNowPlaying(chunkMap[idx]?.poemId ?? null)
      },
      onProgress: (completed, total) => {
        setChunkProgress({ current: completed, total })
      },
      onComplete: () => {
        setSpeakState('idle'); setNowPlaying(null); setChunkProgress(null)
        queueRef.current = null
      },
      onError: (e) => {
        setSpeakError(e instanceof Error ? e.message : String(e))
        setSpeakState('idle'); setNowPlaying(null); setChunkProgress(null)
        queueRef.current = null
      },
    })
    queueRef.current = queue
    await queue.start()
  }

  const handleSpeakStop = () => {
    queueRef.current?.stop()
    queueRef.current = null
    setSpeakState('idle'); setNowPlaying(null); setChunkProgress(null)
  }

  return (
    <div style={s.wrap}>
      <div style={s.hdr}>
        <span style={s.lbl}>集約　・　歌集</span>
        <span style={s.stat}>{items.length} 曲</span>
      </div>

      <div style={s.tabs}>
        {(['bound', 'fair_copy_or_above', 'all'] as AnthologyFilter[]).map(m => (
          <button key={m} onClick={() => setFilter(m)}
            style={{ ...s.tabBtn, ...(filter === m ? s.tabActive : {}) }}>
            {ANTHOLOGY_FILTER_LABELS[m]}
          </button>
        ))}
      </div>

      <div style={s.readArea}>
        {items.length === 0 ? (
          <div style={s.empty}>—— 該当する組詩がありません</div>
        ) : (
          items.map((p, idx) => (
            <PoemArticle
              key={p.id}
              poem={p}
              isPlaying={nowPlaying === p.id}
              showDivider={idx < items.length - 1}
            />
          ))
        )}
      </div>

      {/* 書き出し */}
      <div style={s.ctrlRow}>
        <span style={s.ctrlLbl}>書き出し</span>
        <button onClick={() => handleExport('text')} disabled={items.length === 0} style={s.exportBtn}>
          {exportType === 'text' ? 'コピー済' : 'テキスト'}
        </button>
        <button onClick={() => handleExport('markdown')} disabled={items.length === 0} style={s.exportBtn}>
          {exportType === 'markdown' ? 'コピー済' : 'Markdown'}
        </button>
        <button onClick={() => handleExport('json')} disabled={items.length === 0} style={s.exportBtn}>
          {exportType === 'json' ? 'コピー済' : 'JSON'}
        </button>
      </div>

      {/* 読み上げ — 全曲連続再生（chunk 単位 queue + 一時停止 / 再開 / 進捗） */}
      <div style={s.ctrlRow}>
        <span style={s.ctrlLbl}>読み上げ</span>
        <select value={providerId} onChange={e => setProviderId(e.target.value as TtsProviderId)} style={s.speakSel}>
          {(['browser', 'xai'] as TtsProviderId[]).map(id => (
            <option key={id} value={id}>{TTS_PROVIDER_LABELS[id]}</option>
          ))}
        </select>
        <button onClick={handleSpeakAll} disabled={items.length === 0}
          style={speakState === 'playing' ? s.speakStopBtn : s.speakBtn}>
          {speakState === 'playing' ? '一時停止' : speakState === 'paused' ? '再開' : '全曲再生'}
        </button>
        {speakState !== 'idle' && (
          <button onClick={handleSpeakStop} style={s.speakStopBtn}>停止</button>
        )}
        <select value={speakRate} onChange={e => setSpeakRate(+e.target.value)} style={s.speakSel}>
          <option value={0.7}>遅 0.7x</option>
          <option value={1.0}>標準 1.0x</option>
          <option value={1.3}>速 1.3x</option>
        </select>
        {voices.length > 0 && (
          <select value={voiceId} onChange={e => setVoiceId(e.target.value)} style={s.speakSel}>
            <option value="">声 (自動)</option>
            {voices.map(v => (
              <option key={v.id} value={v.id}>{v.label}</option>
            ))}
          </select>
        )}
        {chunkProgress && (
          <span style={s.progressStyle}>
            {chunkProgress.current} / {chunkProgress.total} 文
          </span>
        )}
      </div>
      {/* VOICEVOX エンドポイント設定 — 既定 http://localhost:50021、本番 HTTPS では HTTPS 化したエンドポイントが必要 */}
      {providerId === 'voicevox' && (
        <div style={s.ctrlRow}>
          <span style={s.ctrlLbl}>VOICEVOX URL</span>
          <input
            type="text"
            value={vvUrl}
            onChange={e => setVvUrl(e.target.value)}
            onBlur={() => setVoicevoxUrl(vvUrl)}
            placeholder="http://localhost:50021"
            style={s.vvInput}
            spellCheck={false}
          />
          <span style={s.vvHint}>
            voicevox_engine をローカルで起動 (port 50021) または HTTPS リバースプロキシ
          </span>
        </div>
      )}
      {speakError && <div style={s.errStyle}>読み上げ失敗: {speakError}</div>}
    </div>
  )
}
