#!/usr/bin/env node
// 採用済み corpus への embedding 一括バックフィル（Admin SDK 直叩き）
// 使い方: node --env-file=.env.local scripts/backfill-embeddings.mjs [--limit=50] [--dry-run]
// 既に embedding を持つ doc はスキップ。全 uid を対象に処理する一回限りの管理用ツール。

import { initializeApp, getApps, cert } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'

const args = Object.fromEntries(
  process.argv.slice(2).map(a => {
    const m = a.match(/^--([^=]+)(?:=(.+))?$/)
    return m ? [m[1], m[2] ?? true] : [a, true]
  })
)
const LIMIT  = Number(args.limit) || 100
const DRY    = !!args['dry-run']

if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_PRIVATE_KEY) {
  console.error('FIREBASE_PROJECT_ID / FIREBASE_PRIVATE_KEY が未設定')
  process.exit(1)
}
if (!process.env.OPENAI_API_KEY) {
  console.error('OPENAI_API_KEY が未設定')
  process.exit(1)
}

if (!getApps().length) {
  initializeApp({
    credential: cert({
      projectId:   process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey:  process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  })
}
const db = getFirestore()

async function getEmbedding(text) {
  const res = await fetch('https://api.openai.com/v1/embeddings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({ input: text, model: 'text-embedding-3-small' }),
  })
  if (!res.ok) return null
  const data = await res.json()
  return data.data?.[0]?.embedding ?? null
}

const snap = await db.collection('corpus').where('verdict', '==', 'accepted').get()
const targets = snap.docs.filter(d => {
  const v = d.data()
  return !v.embedding && (v.text ?? '').trim().length > 0
})

console.log(`scanned: ${snap.size}, candidates: ${targets.length}, limit: ${LIMIT}, dry-run: ${DRY}`)

const slice = targets.slice(0, LIMIT)
let updated = 0, failed = 0

for (const [i, doc] of slice.entries()) {
  const v = doc.data()
  const preview = (v.text ?? '').slice(0, 30).replace(/\n/g, ' ')
  if (DRY) {
    console.log(`[dry] ${i + 1}/${slice.length}  uid=${v.uid?.slice(0, 8)}  ${preview}`)
    continue
  }
  const emb = await getEmbedding(v.text)
  if (emb) {
    await doc.ref.update({ embedding: emb })
    updated++
    console.log(`  ok  ${i + 1}/${slice.length}  ${preview}`)
  } else {
    failed++
    console.log(`  ng  ${i + 1}/${slice.length}  ${preview}`)
  }
}

console.log(`done. updated=${updated} failed=${failed} remaining≈${targets.length - updated}`)
process.exit(0)
