import { validateBudget } from './budget'
import type { AppState } from './types'

export interface ComplianceGap {
  id: string
  requirementId: string
  clauseId: string
  title: string
  steps: string[]
}

export function gapsForOpportunity(state: AppState, oppRef: string): ComplianceGap[] {
  const opp = state.opportunities.find((o) => o.reference === oppRef)
  if (!opp) return []
  const reqs = state.requirements.filter((r) => r.opportunityId === opp.id)
  const gaps: ComplianceGap[] = []

  for (const r of reqs) {
    if (r.clauseId === 'R1' && r.status === 'blocked') {
      gaps.push({
        id: 'gap-reg',
        requirementId: r.id,
        clauseId: 'R1',
        title: 'Missing company registration',
        steps: ['Upload valid trade license', 'Link evidence to R1', 'Request reviewer approval'],
      })
    }
    if (r.clauseId === 'R2') {
      const ev = r.evidenceIds.map((id) => state.evidence.find((e) => e.id === id)).filter(Boolean)
      const expired = ev.some((e) => e?.approvalStatus === 'expired')
      if (expired || r.status === 'blocked') {
        gaps.push({
          id: 'gap-exp',
          requirementId: r.id,
          clauseId: 'R2',
          title: 'Expired experience evidence',
          steps: ['Renew project completion certificates', 'Update validity dates', 'Re-run compliance check'],
        })
      }
    }
  }
  return gaps
}

export function canMarkReady(state: AppState, opportunityId: string): { ok: boolean; reasons: string[] } {
  const reqs = state.requirements.filter((r) => r.opportunityId === opportunityId)
  const reasons: string[] = []
  for (const r of reqs) {
    if ((r.obligation === 'mandatory' || r.obligation === 'prohibited') && r.status !== 'approved' && r.status !== 'na') {
      reasons.push(`Mandatory item ${r.clauseId} is ${r.status}`)
    }
  }
  const bud = state.budgets.find((b) => b.opportunityId === opportunityId)
  if (bud) {
    const v = validateBudget(bud)
    if (v.excessMinor > 0) reasons.push('Budget exceeds ceiling')
    if (!bud.approved) reasons.push('Budget not finance-approved')
  }
  return { ok: reasons.length === 0, reasons }
}