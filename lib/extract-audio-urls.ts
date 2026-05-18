// Suno wrapper のレスポンスから audio_url を再帰抽出。
// ベンダー差を吸収するため audio_url / audioUrl / mp3_url 系のキーを広めに拾う。
// また、value 側の文字列で .mp3 / .m4a / .wav / .ogg URL を持つものも候補に含める。

export function extractAudioUrls(obj: unknown): string[] {
  const found: string[] = []
  const visit = (v: unknown) => {
    if (!v) return
    if (typeof v === 'string') {
      if (/^https?:\/\/.+\.(mp3|m4a|wav|ogg)(\?|$)/i.test(v)) found.push(v)
      return
    }
    if (Array.isArray(v)) { v.forEach(visit); return }
    if (typeof v === 'object') {
      for (const [k, val] of Object.entries(v as Record<string, unknown>)) {
        if (typeof val === 'string' && /audio.*url|mp3.*url|stream.*url|song.*url/i.test(k)) {
          if (val.startsWith('http')) found.push(val)
        } else {
          visit(val)
        }
      }
    }
  }
  visit(obj)
  return Array.from(new Set(found))
}
