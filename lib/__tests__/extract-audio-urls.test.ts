import { describe, it, expect } from 'vitest'
import { extractAudioUrls } from '../extract-audio-urls'

describe('extractAudioUrls', () => {
  it('audio_url キーを直接拾う', () => {
    const r = extractAudioUrls({ audio_url: 'https://x.test/a.mp3' })
    expect(r).toEqual(['https://x.test/a.mp3'])
  })

  it('camelCase の audioUrl も拾う', () => {
    const r = extractAudioUrls({ audioUrl: 'https://x.test/a.m4a' })
    expect(r).toEqual(['https://x.test/a.m4a'])
  })

  it('mp3_url / stream_url / song_url も対象', () => {
    const r = extractAudioUrls({
      mp3_url: 'https://x.test/1.mp3',
      streamUrl: 'https://x.test/2.mp3',
      song_url: 'https://x.test/3.mp3',
    })
    expect(r.sort()).toEqual([
      'https://x.test/1.mp3',
      'https://x.test/2.mp3',
      'https://x.test/3.mp3',
    ])
  })

  it('配列・ネストオブジェクト内も再帰探索', () => {
    const r = extractAudioUrls({
      data: [
        { audio_url: 'https://x.test/a.mp3' },
        { nested: { audioUrl: 'https://x.test/b.wav' } },
      ],
    })
    expect(r.sort()).toEqual(['https://x.test/a.mp3', 'https://x.test/b.wav'])
  })

  it('audio キー外でも拡張子付き URL は拾う', () => {
    const r = extractAudioUrls({ random: 'https://x.test/song.ogg?token=abc' })
    expect(r).toEqual(['https://x.test/song.ogg?token=abc'])
  })

  it('重複は 1 つにまとめる', () => {
    const r = extractAudioUrls({
      audio_url: 'https://x.test/a.mp3',
      backup: { audio_url: 'https://x.test/a.mp3' },
    })
    expect(r).toEqual(['https://x.test/a.mp3'])
  })

  it('null / undefined / 空オブジェクトは空配列', () => {
    expect(extractAudioUrls(null)).toEqual([])
    expect(extractAudioUrls(undefined)).toEqual([])
    expect(extractAudioUrls({})).toEqual([])
    expect(extractAudioUrls([])).toEqual([])
  })

  it('audio_url 系キーでも http から始まらない値は除外', () => {
    const r = extractAudioUrls({ audio_url: 'not-a-url' })
    expect(r).toEqual([])
  })
})
