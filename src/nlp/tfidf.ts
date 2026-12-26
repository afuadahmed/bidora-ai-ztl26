import { tokenize } from './tokenize'

function tf(tokens: string[]): Map<string, number> {
  const m = new Map<string, number>()
  for (const t of tokens) m.set(t, (m.get(t) ?? 0) + 1)
  return m
}

function idf(docs: string[][]): Map<string, number> {
  const df = new Map<string, number>()
  const n = docs.length
  for (const doc of docs) {
    const seen = new Set(doc)
    for (const t of seen) df.set(t, (df.get(t) ?? 0) + 1)
  }
  const out = new Map<string, number>()
  for (const [t, d] of df) out.set(t, Math.log((n + 1) / (d + 1)) + 1)
  return out
}

function vec(tfMap: Map<string, number>, idfMap: Map<string, number>): Map<string, number> {
  const v = new Map<string, number>()
  for (const [t, f] of tfMap) v.set(t, f * (idfMap.get(t) ?? 1))
  return v
}

function cosine(a: Map<string, number>, b: Map<string, number>): number {
  let dot = 0
  let na = 0
  let nb = 0
  for (const [, v] of a) na += v * v
  for (const [, v] of b) nb += v * v
  for (const [t, va] of a) {
    const vb = b.get(t)
    if (vb) dot += va * vb
  }
  const denom = Math.sqrt(na) * Math.sqrt(nb)
  return denom === 0 ? 0 : dot / denom
}

export interface RankedPassage {
  id: string
  score: number
  matchedTerms: string[]
  reason: string
  body: string
}

export function rankKnowledge(
  query: string,
  records: { id: string; body: string; approved: boolean }[],
  limit = 5,
): RankedPassage[] {
  const approved = records.filter((r) => r.approved)
  if (!approved.length) return []
  const qTokens = tokenize(query)
  const docs = approved.map((r) => tokenize(r.body))
  const idfMap = idf([qTokens, ...docs])
  const qVec = vec(tf(qTokens), idfMap)
  const results: RankedPassage[] = []
  for (let i = 0; i < approved.length; i++) {
    const dVec = vec(tf(docs[i]), idfMap)
    const score = cosine(qVec, dVec)
    if (score <= 0.01) continue
    const matchedTerms = qTokens.filter((t) => docs[i].includes(t)).slice(0, 8)
    results.push({
      id: approved[i].id,
      score,
      matchedTerms,
      reason: `TF-IDF cosine ${score.toFixed(3)}`,
      body: approved[i].body,
    })
  }
  return results.sort((a, b) => b.score - a.score).slice(0, limit)
}