'use client'

// 蒸留パネル — API 設定 + 断片投入 textarea + 散漫度スライダ + 結果 grid
// page.tsx から切り出した。distill 状態 (input/tempIdx/loading/fragments) は内部完結

import { useState } from 'react'
import type { CSSProperties } from 'react'
import ApiSettings from '@/components/ApiSettings'
import FragmentCard from '@/components/FragmentCard'
import { TEMP_LABELS } from '@/lib/types'
import type { ApiType, CorpusItem, GenerateResponse } from '@/lib/types'

interface Props {
  apiType: ApiType
  userKey: string
  idToken: string | null
  corpus: CorpusItem[]
  onApiTypeChange: (t: ApiType) => void
  onUserKeyChange: (k: string) => void
  onVerdict: (item: Omit<CorpusItem, 'id' | 'created_at'>) => void | Promise<void>
}

export default function DistillPanel({
  apiType, userKey, idToken, corpus,
  onApiTypeChange, onUserKeyChange, onVerdict,
}: Props) {
  const [input, setInput]     = useState('')
  const [tempIdx, setTempIdx] = useState(2)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [fragments, setFragments] = useState<string[]>([])
  const [usedModel, setUsedModel] = useState('')
  const [sessionKey, setSessionKey] = useState(0)

  // 生成
  // - サインイン中: サーバーが Firestore から uid scope の採用断片を top-k で取得（RAG）
  // - 未サインイン: クライアントが localStorage から最新 5 件を送信（フォールバック）
  const handleDistill = async () => {
    if (!input.trim() || loading) return
    setLoading(true); setError(''); setFragments([])
    const accepted = idToken ? [] : corpus.filter(c => c.verdict === 'accepted').slice(0, 5)
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (idToken) headers.Authorization = `Bearer ${idToken}`
    try {
      const res = await fetch('/api/distill', {
        method: 'POST',
        headers,
        body: JSON.stringify({ input, tempIdx, apiType, userApiKey: userKey || undefined, accepted }),
      })
      const data = await res.json() as GenerateResponse & { error?: string }
      if (data.error) throw new Error(data.error)
      setFragments(data.fragments)
      setUsedModel(data.model)
      setSessionKey(k => k + 1)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally { setLoading(false) }
  }

  return (
    <>
      <section style={sec}>
        <div style={lbl}>API 設定</div>
        <ApiSettings
          apiType={apiType} userKey={userKey}
          onApiTypeChange={onApiTypeChange} onUserKeyChange={onUserKeyChange}
        />
      </section>

      <section style={sec}>
        <div style={lbl}>断片を投げる</div>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleDistill() }}
          placeholder="単語、断片、矛盾　——　何でも"
          style={ta}
        />
        <div style={tempRow}>
          <span style={tempLbl}>散漫度</span>
          <input type="range" min={0} max={4} step={1} value={tempIdx}
            onChange={e => setTempIdx(+e.target.value)}
            style={{ flex: 1, accentColor: 'var(--acc)', cursor: 'pointer' }} />
          <span style={tempDesc}>{TEMP_LABELS[tempIdx]}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button onClick={handleDistill} disabled={loading} style={distillBtn}>
            {loading ? '——' : '蒸留する'}
          </button>
          {usedModel && !loading && (
            <span style={modelNote}>— {usedModel}</span>
          )}
          {error && <span style={errStyle}>{error}</span>}
        </div>
      </section>

      {fragments.length > 0 && (
        <section style={sec}>
          <div style={lbl}>断片　——　判定して記録する</div>
          <div style={grid}>
            {fragments.map((text, i) => (
              <FragmentCard
                key={`${sessionKey}-${i}`}
                index={i} text={text} inputWord={input}
                onAccept={onVerdict} onReject={onVerdict}
              />
            ))}
          </div>
        </section>
      )}
    </>
  )
}

const sec: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 14 }
const lbl: CSSProperties = { fontSize: 12, letterSpacing: '.4em', color: 'var(--dim)', fontFamily: 'var(--mono)' }
const ta: CSSProperties = { width: '100%', minHeight: 72, background: 'var(--glass)',
  border: '1px solid var(--border)', color: 'var(--bright)', fontFamily: 'var(--serif)',
  fontWeight: 300, fontSize: 15, lineHeight: 1.9, padding: '14px 16px', resize: 'none', outline: 'none', letterSpacing: '.06em' }
const tempRow: CSSProperties = { display: 'flex', alignItems: 'center', gap: 14 }
const tempLbl: CSSProperties = { fontSize: 12, letterSpacing: '.3em', color: 'var(--dim)', fontFamily: 'var(--mono)', whiteSpace: 'nowrap' }
const tempDesc: CSSProperties = { fontSize: 12, letterSpacing: '.15em', color: 'rgba(255,255,255,.4)', fontFamily: 'var(--mono)', minWidth: 64 }
const distillBtn: CSSProperties = { fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.4em',
  color: '#0a0a0a', background: 'var(--acc)', border: 'none', padding: '11px 28px', cursor: 'pointer' }
const modelNote: CSSProperties = { fontSize: 12, color: 'rgba(255,255,255,.3)', fontFamily: 'var(--mono)', letterSpacing: '.15em' }
const errStyle: CSSProperties = { fontSize: 12, color: 'var(--rej)', fontFamily: 'var(--mono)', letterSpacing: '.1em' }
const grid: CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }
