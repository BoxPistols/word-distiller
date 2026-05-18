'use client'

import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import Corpus from '@/components/Corpus'
import Overlay from '@/components/Overlay'
import Auth from '@/components/Auth'
import RandomWord from '@/components/RandomWord'
import Poems from '@/components/Poems'
import Anthology from '@/components/Anthology'
import Composer from '@/components/Composer'
import Visualizer from '@/components/Visualizer'
import HelpGuide from '@/components/HelpGuide'
import ModeTabs from '@/components/ModeTabs'
import type { Mode } from '@/components/ModeTabs'
import DistillPanel from '@/components/DistillPanel'
import { useAuth } from '@/lib/auth-context'
import { useCorpus } from '@/lib/hooks/useCorpus'
import { usePoems } from '@/lib/hooks/usePoems'
import type { ApiType, CorpusItem } from '@/lib/types'

function corpusToText(corpus: CorpusItem[]): string {
  const fmt = (c: CorpusItem) => {
    let s = `——\n${c.text}`
    if (c.reason) s += `\n理由: ${c.reason}`
    if (c.tags?.length) s += `\nタグ: ${c.tags.join(' / ')}`
    return s
  }
  const acc = corpus.filter(c => c.verdict === 'accepted')
  const rej = corpus.filter(c => c.verdict === 'rejected')
  return `=== 採用 ===\n\n${acc.map(fmt).join('\n\n')}\n\n\n=== 却下 ===\n\n${rej.map(fmt).join('\n\n')}`
}

export default function Page() {
  const [apiType, setApiType] = useState<ApiType>('openai')
  const [userKey, setUserKey] = useState('')
  const [overlay, setOverlay] = useState<{ label: string; text: string } | null>(null)
  const [mode, setMode]       = useState<Mode>('anthology')

  const { user, idToken, loading: authLoading } = useAuth()

  // API 設定の読み込みは初回だけ
  useEffect(() => {
    const k = localStorage.getItem('d_key') || ''
    const t = (localStorage.getItem('d_type') || 'openai') as ApiType
    setUserKey(k); setApiType(t)
  }, [])

  const { corpus, syncState, handleVerdict, handleUpdate, handleRemove } = useCorpus({
    uid: user?.uid ?? null,
    idToken: idToken ?? null,
    authLoading,
  })

  const {
    poems,
    handlePoemCreate, handlePoemUpdate, handlePoemRemove,
    handleMergeCorpusToPoem, handleMergePoems,
    handlePromoteToFairCopy, handleSendPoolToPoem,
  } = usePoems({
    uid: user?.uid ?? null,
    idToken: idToken ?? null,
    authLoading,
    syncState,
  })

  // 組詩: AI 意味付け — セクションの行を歌詞らしく繋ぎ直す
  const handlePoetize = async (lines: string[]): Promise<string[]> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (idToken) headers.Authorization = `Bearer ${idToken}`
    const res = await fetch('/api/poetize', {
      method: 'POST',
      headers,
      body: JSON.stringify({ lines, apiType, userApiKey: userKey || undefined }),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({})) as { error?: string }
      throw new Error(err.error || `${res.status}`)
    }
    const data = await res.json() as { poetized: string[] }
    return data.poetized
  }

  // 書き出し
  const handleExport = (type: 'text' | 'json') => {
    if (!corpus.length) return
    const text = type === 'json' ? JSON.stringify(corpus, null, 2) : corpusToText(corpus)
    const label = type === 'json' ? 'JSON' : 'コーパス'
    setOverlay({ label, text })
  }

  return (
    <div style={{ position: 'relative', minHeight: '100vh' }}>
      <div style={wrap}>

        {/* ヘッダー */}
        <header style={header}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
            <span style={title}>詠 — yomu</span>
            <span style={subtitle}>言葉と音声の総合クリエイティブツール</span>
          </div>
          <Auth />
        </header>

        <ModeTabs mode={mode} onChange={setMode} />

        <main style={main}>

          {/* 歌集 — 完成品の組詩を一箇所に集めて通読・全曲書き出し・全曲読み上げ */}
          {mode === 'anthology' && (
            <div id="panel-anthology" role="tabpanel" aria-labelledby="tab-anthology">
              <Anthology poems={poems} authToken={idToken ?? undefined} />
            </div>
          )}

          {/* 組詩 — 採用断片やランダム語を行として組み、清書・製本版へ昇華させる */}
          {mode === 'poems' && (
            <div id="panel-poems" role="tabpanel" aria-labelledby="tab-poems">
              <Poems
                poems={poems}
                acceptedCorpus={corpus.filter(c => c.verdict === 'accepted')}
                authToken={idToken ?? undefined}
                onCreate={handlePoemCreate}
                onUpdate={handlePoemUpdate}
                onRemove={handlePoemRemove}
                onMergePoems={handleMergePoems}
                onPromoteToFairCopy={handlePromoteToFairCopy}
                onPoetize={handlePoetize}
              />
            </div>
          )}

          {/* 作曲 — 組詩のセクションを選んで AI でメロディ化、Tone.js でライブ再生 */}
          {mode === 'compose' && (
            <div id="panel-compose" role="tabpanel" aria-labelledby="tab-compose">
              <Composer
                poems={poems}
                apiType={apiType}
                userApiKey={userKey}
                authToken={idToken ?? undefined}
              />
            </div>
          )}

          {/* 映像 — 組詩の各行に同期した抽象映像（Canvas 2D + 粒子＋残像、朝霧モチーフ） */}
          {mode === 'video' && (
            <div id="panel-video" role="tabpanel" aria-labelledby="tab-video">
              <Visualizer poems={poems} />
            </div>
          )}

          {/* コーパス */}
          {mode === 'corpus' && (
            <div id="panel-corpus" role="tabpanel" aria-labelledby="tab-corpus">
              <Corpus
                corpus={corpus}
                poems={poems}
                onRemove={handleRemove}
                onUpdate={handleUpdate}
                onExport={handleExport}
                onMergeToPoem={handleMergeCorpusToPoem}
              />
            </div>
          )}

          {/* 蒸留 — API 設定 + 断片投入 + 出力をまとめる */}
          {mode === 'distill' && (
            <div id="panel-distill" role="tabpanel" aria-labelledby="tab-distill">
              <DistillPanel
                apiType={apiType}
                userKey={userKey}
                idToken={idToken ?? null}
                corpus={corpus}
                onApiTypeChange={setApiType}
                onUserKeyChange={setUserKey}
                onVerdict={handleVerdict}
              />
            </div>
          )}

          {/* ランダム生成モード — 蒸留の対極（意味を持たせない＝詩的） */}
          {mode === 'random' && (
            <div id="panel-random" role="tabpanel" aria-labelledby="tab-random">
              <RandomWord onSendToPoem={handleSendPoolToPoem} />
            </div>
          )}

          {mode === 'help' && (
            <div id="panel-help" role="tabpanel" aria-labelledby="tab-help">
              <HelpGuide />
            </div>
          )}

        </main>

        <footer style={foot}>
          <span>private / corpus builder</span>
          <span style={{ display: 'flex', gap: 18 }}>
            <span style={syncStyle(syncState)}>
              {syncState === 'db' ? 'DB同期' : syncState === 'local' ? 'ローカルのみ' : '——'}
            </span>
            <span>採用 {corpus.filter(c => c.verdict === 'accepted').length} / 組詩 {poems.length}</span>
          </span>
        </footer>
      </div>

      {overlay && (
        <Overlay label={overlay.label} text={overlay.text} onClose={() => setOverlay(null)} />
      )}
    </div>
  )
}

const wrap: CSSProperties = { maxWidth: 900, margin: '0 auto', padding: '0 28px' }
const header: CSSProperties = { padding: '48px 0 26px', borderBottom: '1px solid var(--border)',
  display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap' }
const title: CSSProperties = { fontSize: 13, letterSpacing: '.45em', color: 'var(--dim)', fontFamily: 'var(--mono)', textTransform: 'uppercase' }
const subtitle: CSSProperties = { fontSize: 12, letterSpacing: '.2em', color: 'rgba(255,255,255,.25)', fontFamily: 'var(--mono)' }
const main: CSSProperties = { padding: '48px 0', display: 'flex', flexDirection: 'column', gap: 56 }
const foot: CSSProperties = { padding: '22px 0 44px', borderTop: '1px solid var(--border)',
  fontFamily: 'var(--mono)', fontSize: 12, letterSpacing: '.2em',
  color: 'rgba(255,255,255,.15)', display: 'flex', justifyContent: 'space-between' }
const syncStyle = (s: 'unknown' | 'db' | 'local'): CSSProperties => ({
  color: s === 'db' ? 'var(--acc)' : s === 'local' ? 'rgba(140,220,200,.55)' : 'rgba(255,255,255,.15)',
})
