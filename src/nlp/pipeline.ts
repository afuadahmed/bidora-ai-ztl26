import type { AppState } from '../domain/types'
import { classifyClause, predictTopic } from './classify'
import { rankKnowledge } from './tfidf'
import { segmentClauses } from './tokenize'

export function runAnalyst(text: string) {
  const steps = ['segment', 'classify', 'extract numbers/dates', 'topic predict']
  const segments = segmentClauses(text)
  const clauses = segments.map((s) => {
    const c = classifyClause(s.id, s.excerpt)
    return { ...c, topic: predictTopic(s.excerpt) }
  })
  let deadline: string | undefined
  const dl = text.match(/deadline[:\s]+([^\n]+)/i)
  if (dl) deadline = dl[1]
  let ceiling: string | undefined
  const ceil = text.match(/USD\s*([\d,]+)/i)
  if (ceil) ceiling = `USD ${ceil[1]}`
  return { engine: 'local-analyst', steps, clauses, deadline, ceiling }
}

export function runMatcher(state: AppState, requirementId: string) {
  const req = state.requirements.find((r) => r.id === requirementId)
  if (!req) return { passages: [], gaps: ['Requirement not found'] }
  const opp = state.opportunities.find((o) => o.id === req.opportunityId)
  const scopedKb = state.knowledge.filter(
    (k) => k.approved && (k.permittedScopes.includes('all') || k.permittedScopes.includes(opp?.reference ?? '')),
  )
  const passages = rankKnowledge(req.excerpt, scopedKb)
  const gaps = passages.length ? [] : ['No approved knowledge match — attach evidence']
  return { requirementId, passages, gaps, engine: 'local-matcher' }
}

export function runWriter(state: AppState, opportunityId: string, sectionTitle: string) {
  const steps = ['scope knowledge', 'TF-IDF retrieve', 'compose sentences', 'mark gaps']
  const opp = state.opportunities.find((o) => o.id === opportunityId)
  const query = 'technical methodology delivery schedule implementation'
  const scopedKb = state.knowledge.filter(
    (k) =>
      k.approved &&
      (k.permittedScopes.includes('all') || k.permittedScopes.includes(opp?.reference ?? '')),
  )
  const ranked = rankKnowledge(query, scopedKb)
  const citations = ranked.map((r) => r.id)
  let content = `${sectionTitle}\n\n`
  if (ranked[0]) {
    content += `Our approach follows ${ranked[0].body.slice(0, 200)}… (source: ${ranked[0].id}). `
  }
  if (ranked[1]) content += `Delivery draws on ${ranked[1].id} practices. `
  const gaps: string[] = []
  const pmReq = state.requirements.find((r) => r.opportunityId === opportunityId && r.clauseId === 'R4')
  if (pmReq && pmReq.status !== 'approved') gaps.push('[Evidence required] for proposed project manager staffing details')
  if (!ranked.length) gaps.push('[Evidence required] no approved knowledge passages matched')
  content += gaps.join(' ')
  return { engine: 'local-writer', steps, content, citations, gaps }
}

export function runReviewer(state: AppState, opportunityId: string) {
  const section = state.sections.find((s) => s.opportunityId === opportunityId)
  const findings: { clauseId: string; severity: string; reason: string; nextAction: string }[] = []
  if (section?.content.match(/\b100\b.*projects/i)) {
    findings.push({
      clauseId: 'R2',
      severity: 'high',
      reason: 'Unsupported claim of 100 completed projects',
      nextAction: 'Revise to cite KB-003/KB-004 or mark evidence gap',
    })
  }
  const bud = state.budgets.find((b) => b.opportunityId === opportunityId)
  return { engine: 'local-reviewer', findings, budgetId: bud?.id }
}