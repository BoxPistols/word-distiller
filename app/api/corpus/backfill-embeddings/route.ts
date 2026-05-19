import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/firebase'
import { verifyAuth } from '@/lib/auth-server'
import { getEmbedding } from '@/lib/embedding'
import type { CorpusItem } from '@/lib/types'

// 旧データへの embedding 一括バックフィル
// 採用断片のうち embedding を持たないものに付与する。手動 1 回叩く想定。
// 安全策:
//   - uid scope を強制
//   - 1 リクエストの上限を limit クエリで制限（既定 50）
//   - 既に embedding を持つ doc はスキップ
//   - OpenAI 失敗 doc も処理は続行し、失敗カウントで集計

export async function POST(req: NextRequest) {
  if (!db) return NextResponse.json({ error: 'Firebase未設定' }, { status: 500 })
  const uid = await verifyAuth(req)
  if (!uid) return NextResponse.json({ error: 'unauthenticated' }, { status: 401 })

  const url = new URL(req.url)
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 50, 1), 200)

  try {
    const snap = await db.collection('corpus')
      .where('uid', '==', uid)
      .where('verdict', '==', 'accepted')
      .get()

    // embedding 未設定の doc を抽出
    const targets = snap.docs.filter(d => {
      const data = d.data() as CorpusItem
      return !data.embedding && (data.text ?? '').trim().length > 0
    }).slice(0, limit)

    let updated = 0
    let failed = 0

    for (const doc of targets) {
      const data = doc.data() as CorpusItem
      const emb = await getEmbedding(data.text)
      if (emb) {
        await doc.ref.update({ embedding: emb })
        updated++
      } else {
        failed++
      }
    }

    return NextResponse.json({
      scanned: snap.size,
      candidates: targets.length,
      updated,
      failed,
      remaining: Math.max(0, snap.docs.filter(d => {
        const data = d.data() as CorpusItem
        return !data.embedding && (data.text ?? '').trim().length > 0
      }).length - updated),
    })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 })
  }
}
