// 作曲モードの 3 種類の音源生成 API を呼び出すクライアント
// - /api/compose:  歌詞→Melody JSON (LLM)
// - /api/musicgen: prompt→audioUrl (Replicate MusicGen)
// - /api/suno:     歌詞+style→Suno API レスポンス
//
// 例外メッセージはサーバー側 { error: string } を優先し、なければ HTTP status code を投げる

import type { Melody } from '@/app/api/compose/route'
import type { ApiType } from '@/lib/types'
import { extractAudioUrls } from '@/lib/extract-audio-urls'

interface BaseAuth {
  authToken?: string
}

export interface ComposeOpts extends BaseAuth {
  lines: string[]
  apiType: ApiType
  userApiKey?: string
  bpm: number | null
  key: string | null
  mode: string | null
  randomLevel: number
}

export interface MusicgenOpts extends BaseAuth {
  prompt: string
  duration: number
  bpm: number | null
  key: string | null
  mode: string | null
  replicateKey?: string
}

export interface SunoOpts extends BaseAuth {
  lyrics: string
  style: string
  title: string
  customEndpoint?: string
  sunoKey?: string
}

async function failFromResponse(res: Response): Promise<never> {
  const data = await res.json().catch(() => ({})) as { error?: string }
  throw new Error(data.error || `${res.status}`)
}

export async function callCompose(opts: ComposeOpts): Promise<{ melody: Melody; model: string }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (opts.authToken) headers.Authorization = `Bearer ${opts.authToken}`
  const res = await fetch('/api/compose', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      lines: opts.lines,
      apiType: opts.apiType,
      userApiKey: opts.userApiKey || undefined,
      bpm: opts.bpm,
      key: opts.key,
      mode: opts.mode,
      randomLevel: opts.randomLevel,
    }),
  })
  const data = await res.json().catch(() => ({})) as { melody?: Melody; model?: string; error?: string }
  if (!res.ok || data.error) throw new Error(data.error || `${res.status}`)
  if (!data.melody) throw new Error('empty melody')
  return { melody: data.melody, model: data.model ?? '' }
}

export async function callMusicgen(opts: MusicgenOpts): Promise<string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (opts.authToken) headers.Authorization = `Bearer ${opts.authToken}`
  if (opts.replicateKey) headers['X-Replicate-Key'] = opts.replicateKey
  const res = await fetch('/api/musicgen', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      prompt: opts.prompt,
      duration: opts.duration,
      bpm: opts.bpm,
      key: opts.key,
      mode: opts.mode,
    }),
  })
  const data = await res.json().catch(() => ({})) as { audioUrl?: string; error?: string }
  if (!res.ok || data.error) throw new Error(data.error || `${res.status}`)
  if (!data.audioUrl) throw new Error('empty audio url')
  return data.audioUrl
}

export async function callSuno(opts: SunoOpts): Promise<{ result: unknown; extractedUrls: string[] }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (opts.authToken) headers.Authorization = `Bearer ${opts.authToken}`
  if (opts.sunoKey) headers['X-Suno-Key'] = opts.sunoKey
  const res = await fetch('/api/suno', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      lyrics: opts.lyrics,
      style: opts.style,
      title: opts.title,
      customEndpoint: opts.customEndpoint || undefined,
    }),
  })
  const data = await res.json().catch(() => ({})) as { result?: unknown; error?: string }
  if (!res.ok || data.error) await failFromResponse(res)
  return { result: data.result, extractedUrls: extractAudioUrls(data.result) }
}
