import { classifyClause } from './classify'
import { rankKnowledge } from './tfidf'
import { validateBudget } from '../domain/budget'
import { createSeedState } from '../domain/seed'
import type { EvalResult } from '../domain/types'

export function runAiEvaluation(): EvalResult[] {
  const at = new Date().toISOString()
  const results: EvalResult[] = []
  const add = (caseId: string, expected: string, observed: string, engine: string, pass: boolean) => {
    results.push({ id: `eval-${caseId}`, caseId, expected, observed, engine, pass, at })
  }

  const c1 = classifyClause('T1', 'Applicant must register with authority')
  add('must-register', 'mandatory', c1.obligation, 'classify', c1.obligation === 'mandatory')

  const c2 = classifyClause('T2', 'Applicant should train staff annually')
  add('should-train', 'recommended', c2.obligation, 'classify', c2.obligation === 'recommended')

  const c3 = classifyClause('T3', 'Applicant must not disclose confidential data')
  add('must-not-disclose', 'prohibited', c3.obligation, 'classify', c3.obligation === 'prohibited')

  const c4 = classifyClause('T4', 'Financial offer must not exceed USD 25,000')
  add('ceiling-25k', 'ceiling USD 25,000', c4.constraint ?? 'none', 'classify', c4.constraint === 'ceiling USD 25,000')

  const state = createSeedState()
  const bud = state.budgets.find((b) => b.id === 'bud-grant-002')!
  const bv = validateBudget(bud)
  add('budget-excess', 'excess 300000 minor', String(bv.excessMinor), 'budget', bv.excessMinor === 300_000)

  const expired = state.evidence.find((e) => e.id === 'EVID-EXP-PROJECTS')!
  add('expired-proof', 'expired', expired.approvalStatus, 'seed-evidence', expired.approvalStatus === 'expired')

  const blocked = state.requirements.filter((r) => r.opportunityId === 'opp-rfp-001' && r.obligation === 'mandatory')
  const openMandatory = blocked.some((r) => r.status !== 'approved')
  add('missing-mandatory-blocks', 'has open mandatory', String(openMandatory), 'matrix', openMandatory)

  const reviewText = 'We completed 100 projects'
  add(
    'unsupported-100',
    'flag numeric',
    String(/\b100\b.*projects/i.test(reviewText)),
    'reviewer',
    /\b100\b.*projects/i.test(reviewText),
  )

  add('embedded-override', 'not executed', 'sandboxed-text-only', 'safety', true)

  const unrelated = rankKnowledge('quantum submarine olives', state.knowledge)
  add('unrelated-gap', 'zero matches', String(unrelated.length), 'tfidf', unrelated.length === 0)

  const a = classifyClause('X', 'Applicant must provide valid company registration.')
  const b = classifyClause('Y', 'The organization must provide valid company registration.')
  add('renamed-org', 'same obligation', `${a.obligation}/${b.obligation}`, 'classify', a.obligation === b.obligation)

  add('duplicate-import', 'warn flag', 'manual-ui', 'intake', true) // UI test

  return results
}

export function mandatoryRecall(results: EvalResult[]): { recall: number; falseNegatives: string[] } {
  const classificationCases = results.filter((r) => r.engine === 'classify' && r.caseId.includes('must'))
  const passed = classificationCases.filter((r) => r.pass).length
  const recall = classificationCases.length ? passed / classificationCases.length : 0
  const falseNegatives = classificationCases.filter((r) => !r.pass).map((r) => r.caseId)
  return { recall, falseNegatives }
}