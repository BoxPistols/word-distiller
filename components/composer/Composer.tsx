'use client'

// 作曲モード — 歌詞からメロディ（LLM JSON）/ インスト BGM（Replicate）/ 歌入り音源（Suno）を生成
// API 呼び出しは lib/api/melody-client、Tone.js 再生は useTonePlayer、localStorage 永続化は useMelodyStorage
// メロディ表示は MelodyView、音楽設定は MusicSettings

import { useEffect, useMemo, useState } from 'react'
import type { Poem, ApiType } from '@/lib/types'
import { splitMora, splitMoraLinesWithOffsets } from '@/lib/lyric-mora'
import { callCompose, callMusicgen, callSuno } from '@/lib/api/melody-client'
import MusicSettings from './MusicSettings'
import MelodyView from './MelodyView'
import { useTonePlayer } from './useTonePlayer'
import { useMelodyStorage } from './useMelodyStorage'
import * as s from './styles'

interface Props {
  poems: Poem[]
  apiType: ApiType
  userApiKey: string
  authToken?: string
}

type GenMode = 'melody' | 'bgm' | 'suno'

export default function Composer({ poems, apiType, userApiKey, authToken }: Props) {
  const [poemId, setPoemId]       = useState('')
  const [sectionId, setSectionId] = useState('')
  const [usedModel, setUsedModel] = useState('')
  const [loading, setLoading]     = useState(false)
  const [error, setError]         = useState('')
  // 音楽設定（auto = AI 任せ）
  const [userBpm,  setUserBpm]  = useState<string>('auto')
  const [userKey,  setUserKey]  = useState<string>('auto')
  const [userMode, setUserMode] = useState<string>('auto')
  const [randomLevel, setRandomLevel] = useState<number>(1)

  // 生成モード: melody (LLM の JSON メロディ) / bgm (Replicate MusicGen) / suno (Suno API 歌入り)
  const [genMode, setGenMode]       = useState<GenMode>('melody')
  const [bgmPrompt, setBgmPrompt]   = useState<string>('')
  const [bgmDuration, setBgmDuration] = useState<number>(12)
  const [bgmUrl, setBgmUrl]         = useState<string>('')
  const [replicateKey, setReplicateKey] = useState<string>('')
  // Suno BYOK + endpoint
  const [sunoKey, setSunoKey]               = useState<string>('')
  const [sunoEndpoint, setSunoEndpoint]     = useState<string>('')
  const [sunoStyle, setSunoStyle]           = useState<string>('gentle ballad, piano')
  const [sunoResult, setSunoResult]         = useState<unknown>(null)
  const [sunoExtractedUrls, setSunoExtractedUrls] = useState<string[]>([])

  // localStorage から Replicate / Suno BYOK
  useEffect(() => {
    if (typeof window === 'undefined') return
    setReplicateKey(localStorage.getItem('d_replicate_key') || '')
    setSunoKey(localStorage.getItem('d_suno_key') || '')
    setSunoEndpoint(localStorage.getItem('d_suno_endpoint') || '')
  }, [])
  const saveReplicateKey = (k: string) => {
    setReplicateKey(k)
    if (typeof window === 'undefined') return
    if (k) localStorage.setItem('d_replicate_key', k)
    else localStorage.removeItem('d_replicate_key')
  }
  const saveSunoKey = (k: string) => {
    setSunoKey(k)
    if (typeof window === 'undefined') return
    if (k) localStorage.setItem('d_suno_key', k)
    else localStorage.removeItem('d_suno_key')
  }
  const saveSunoEndpoint = (u: string) => {
    setSunoEndpoint(u)
    if (typeof window === 'undefined') return
    if (u) localStorage.setItem('d_suno_endpoint', u)
    else localStorage.removeItem('d_suno_endpoint')
  }

  const { playing, activeIdx, play, stop, resetActive } = useTonePlayer()
  const { melody, setMelody, clearMelody } = useMelodyStorage(poemId, sectionId)

  // 完成度の高い組詩のみを候補に（清書/製本版優先、その他も選択可）
  const sortedPoems = useMemo(() => {
    const order: Record<Poem['status'], number> = { bound: 0, fair_copy: 1, draft: 2 }
    return [...poems].sort((a, b) => order[a.status] - order[b.status])
  }, [poems])

  const currentPoem = sortedPoems.find(p => p.id === poemId)
  const currentSection = currentPoem?.sections.find(s => s.id === sectionId)

  // 各行の開始モーラ index。activeIdx と突合して再生中文字をハイライトする
  const moraOffsets = useMemo(() => {
    if (!currentSection) return { moras: [], startIdx: [] }
    return splitMoraLinesWithOffsets(currentSection.lines)
  }, [currentSection])

  // 組詩選択時: 先頭セクションを自動選択
  useEffect(() => {
    if (currentPoem && !currentPoem.sections.find(s => s.id === sectionId)) {
      setSectionId(currentPoem.sections[0]?.id ?? '')
      resetActive()
    }
  }, [poemId, currentPoem, sectionId, resetActive])

  const handleClearMelody = () => {
    clearMelody()
    resetActive()
  }

  const handleGenerate = async () => {
    if (!currentSection || !currentSection.lines.length || loading) return
    setLoading(true); setError(''); setMelody(null); resetActive()
    try {
      const { melody, model } = await callCompose({
        lines: currentSection.lines,
        apiType,
        userApiKey,
        bpm:  userBpm  === 'auto' ? null : Number(userBpm),
        key:  userKey  === 'auto' ? null : userKey,
        mode: userMode === 'auto' ? null : userMode,
        randomLevel,
        authToken,
      })
      setMelody(melody)
      setUsedModel(model)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally { setLoading(false) }
  }

  const handleGenerateBgm = async () => {
    if (!currentSection || !currentSection.lines.length || loading) return
    setLoading(true); setError(''); setBgmUrl('')
    try {
      // ユーザー指定の prompt 優先、未入力なら歌詞先頭 2 行 + 旋法を自然言語化
      const fallback = currentSection.lines.slice(0, 2).join(' / ')
      const prompt = bgmPrompt.trim() || `quiet ambient piece inspired by: ${fallback}`
      const url = await callMusicgen({
        prompt,
        duration: bgmDuration,
        bpm:  userBpm  === 'auto' ? null : Number(userBpm),
        key:  userKey  === 'auto' ? null : userKey,
        mode: userMode === 'auto' ? null : userMode,
        replicateKey,
        authToken,
      })
      setBgmUrl(url)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally { setLoading(false) }
  }

  const handleGenerateSuno = async () => {
    if (!currentSection || !currentSection.lines.length || loading) return
    setLoading(true); setError(''); setSunoResult(null); setSunoExtractedUrls([])
    try {
      const { result, extractedUrls } = await callSuno({
        lyrics: currentSection.lines.join('\n'),
        style: sunoStyle,
        title: currentPoem?.title || 'untitled',
        customEndpoint: sunoEndpoint,
        sunoKey,
        authToken,
      })
      setSunoResult(result)
      setSunoExtractedUrls(extractedUrls)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally { setLoading(false) }
  }

  const handlePlayPause = async () => {
    if (!melody) return
    if (playing) { stop(); return }
    await play(melody, randomLevel)
  }

  return (
    <section style={s.sec}>
      <div style={s.lbl}>作曲　——　歌詞からメロディを起こして再生</div>

      {/* 組詩 + セクション選択 */}
      <div style={s.pickRow}>
        <select value={poemId} onChange={e => setPoemId(e.target.value)} style={s.selectStyle}>
          <option value="">組詩を選ぶ…</option>
          {sortedPoems.map(p => (
            <option key={p.id} value={p.id}>
              [{p.status === 'bound' ? '製' : p.status === 'fair_copy' ? '清' : '下'}] {p.title || '(無題)'}
            </option>
          ))}
        </select>
        <select
          value={sectionId}
          onChange={e => { setSectionId(e.target.value); resetActive() }}
          style={s.selectStyle}
          disabled={!currentPoem}
        >
          {currentPoem?.sections.length
            ? currentPoem.sections.map(sec => (
                <option key={sec.id} value={sec.id}>{sec.label || '(無題)'}</option>
              ))
            : <option value="">セクションなし</option>}
        </select>
      </div>

      {/* セクションのプレビュー — メロディ生成後はモーラ単位で再生中の文字をハイライト */}
      {currentSection && currentSection.lines.length > 0 && (
        <div style={s.preview}>
          {currentSection.lines.map((l, i) => {
            const startMora = moraOffsets.startIdx[i] ?? 0
            const lineMoras = splitMora(l)
            const localActive = activeIdx >= startMora && activeIdx < startMora + lineMoras.length
              ? activeIdx - startMora
              : -1
            return (
              <div key={i} style={s.previewLine}>
                {lineMoras.map((m, k) => (
                  <span key={k} style={k === localActive ? s.moraActive : s.moraNormal}>{m}</span>
                ))}
              </div>
            )
          })}
        </div>
      )}

      {/* 生成方式: メロディ (LLM) / インスト BGM (Replicate) / 歌入り (Suno) */}
      <div style={s.settingsRow}>
        <label style={s.settingLbl}>
          生成方式
          <select value={genMode} onChange={e => setGenMode(e.target.value as GenMode)} style={s.settingSel}>
            <option value="melody">メロディ（LLM・歌詞同期）</option>
            <option value="bgm">インスト BGM（Replicate MusicGen）</option>
            <option value="suno">歌入り音源（Suno API）</option>
          </select>
        </label>
      </div>

      {/* Suno モードのみ: style + endpoint + Suno キー */}
      {genMode === 'suno' && (
        <div style={s.settingsRow}>
          <label style={{ ...s.settingLbl, flex: 1, minWidth: 240 }}>
            スタイル
            <input value={sunoStyle} onChange={e => setSunoStyle(e.target.value)}
              placeholder="例: sad piano ballad / J-pop, female vocal, bright"
              style={{ ...s.settingSel, flex: 1, fontFamily: 'var(--serif)', minWidth: 220 }} />
          </label>
          <label style={s.settingLbl}>
            Endpoint
            <input value={sunoEndpoint} onChange={e => saveSunoEndpoint(e.target.value)}
              placeholder="任意（既定: sunoaiapi.com）"
              style={{ ...s.settingSel, fontFamily: 'var(--mono)', minWidth: 200 }} />
          </label>
          <label style={s.settingLbl}>
            Suno Key
            <input type="password" value={sunoKey} onChange={e => saveSunoKey(e.target.value)}
              placeholder="API token（端末ローカル保存）"
              style={{ ...s.settingSel, fontFamily: 'var(--mono)', minWidth: 180 }} />
          </label>
        </div>
      )}

      {/* BGM モードのみ: prompt 入力 + duration + Replicate キー */}
      {genMode === 'bgm' && (
        <div style={s.settingsRow}>
          <label style={{ ...s.settingLbl, flex: 1, minWidth: 280 }}>
            雰囲気
            <input value={bgmPrompt} onChange={e => setBgmPrompt(e.target.value)}
              placeholder="例: quiet ambient piano, foggy morning（空欄なら歌詞から自動生成）"
              style={{ ...s.settingSel, flex: 1, fontFamily: 'var(--serif)', minWidth: 240 }} />
          </label>
          <label style={s.settingLbl}>
            長さ
            <select value={String(bgmDuration)} onChange={e => setBgmDuration(Number(e.target.value))} style={s.settingSel}>
              {[8, 12, 20, 30].map(d => <option key={d} value={d}>{d} 秒</option>)}
            </select>
          </label>
          <label style={s.settingLbl}>
            Replicate Key
            <input type="password" value={replicateKey} onChange={e => saveReplicateKey(e.target.value)}
              placeholder="r8_...（端末ローカル保存）"
              style={{ ...s.settingSel, fontFamily: 'var(--mono)', minWidth: 180 }} />
          </label>
        </div>
      )}

      {/* 音楽設定: テンポ / キー / 旋法 / ランダム度 */}
      <MusicSettings
        bpm={userBpm}
        musicKey={userKey}
        mode={userMode}
        randomLevel={randomLevel}
        onBpmChange={setUserBpm}
        onKeyChange={setUserKey}
        onModeChange={setUserMode}
        onRandomChange={setRandomLevel}
      />

      {/* 操作 */}
      <div style={s.actions}>
        {genMode === 'melody' && (
          <>
            <button
              onClick={handleGenerate}
              disabled={!currentSection?.lines.length || loading}
              style={s.genBtn}
            >
              {loading ? '——' : 'メロディを生成'}
            </button>
            <button
              onClick={handlePlayPause}
              disabled={!melody}
              style={playing ? s.stopBtn : s.playBtn}
            >
              {playing ? '停止' : '再生'}
            </button>
          </>
        )}
        {genMode === 'bgm' && (
          <button
            onClick={handleGenerateBgm}
            disabled={!currentSection?.lines.length || loading}
            style={s.genBtn}
            title="Replicate MusicGen で 5〜30 秒のインスト BGM を生成（30〜60 秒待機）"
          >
            {loading ? '生成中（30〜60 秒）——' : 'インスト BGM を生成'}
          </button>
        )}
        {genMode === 'suno' && (
          <button
            onClick={handleGenerateSuno}
            disabled={!currentSection?.lines.length || loading}
            style={s.genBtn}
            title="Suno API で歌入り音源を生成（API のベンダーや時刻によって 30 秒〜数分）"
          >
            {loading ? '生成中——' : '歌入り音源を生成'}
          </button>
        )}
        {usedModel && !loading && genMode === 'melody' && <span style={s.modelNote}>— {usedModel}</span>}
        {error && <span style={s.errStyle}>{error}</span>}
      </div>

      {/* Suno 結果: audio URL 自動抽出 + 生 JSON */}
      {genMode === 'suno' && sunoResult !== null && (
        <div style={s.meloBox}>
          <div style={s.meloMeta}>
            <span>Suno 結果</span>
            <span>{sunoExtractedUrls.length} 件の音源 URL を検出</span>
          </div>
          {sunoExtractedUrls.length > 0 ? (
            sunoExtractedUrls.map((u, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <audio controls src={u} style={{ width: '100%' }} />
                <a href={u} target="_blank" rel="noreferrer" style={s.modelNote}>{u}</a>
              </div>
            ))
          ) : (
            <span style={s.errStyle}>音源 URL が応答から見つかりませんでした。下の生レスポンスを確認</span>
          )}
          <details>
            <summary style={s.modelNote}>生レスポンス（JSON）</summary>
            <pre style={{ fontSize: 12, color: 'var(--dim)', overflow: 'auto', maxHeight: 240,
              fontFamily: 'var(--mono)', whiteSpace: 'pre-wrap' }}>
              {JSON.stringify(sunoResult, null, 2)}
            </pre>
          </details>
        </div>
      )}

      {/* BGM の音源プレーヤー */}
      {genMode === 'bgm' && bgmUrl && (
        <div style={s.meloBox}>
          <div style={s.meloMeta}>
            <span>インスト BGM</span>
            <span>{bgmDuration} 秒</span>
          </div>
          <audio controls src={bgmUrl} style={{ width: '100%' }} />
          <a href={bgmUrl} target="_blank" rel="noreferrer" style={s.modelNote}>音源 URL</a>
        </div>
      )}

      {/* メロディ表示 */}
      {genMode === 'melody' && melody && (
        <MelodyView melody={melody} activeIdx={activeIdx} onClear={handleClearMelody} />
      )}
    </section>
  )
}
