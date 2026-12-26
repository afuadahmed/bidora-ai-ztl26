import type { Requirement } from './types'

export interface ReadinessBreakdown {
  percent: number | null
  label: string
  numerator: number
  denominator: number
  mandatoryDone: number
  mandatoryTotal: number
  blockers: string[]
  formula: string
}

export function computeReadiness(reqs: Requirement[], opportunityId: string): ReadinessBreakdown {
  const applicable = reqs.filter(
    (r) =>
      r.opportunityId === opportunityId &&
      r.obligation !== 'informational' &&
      r.status !== 'na',
  )
  const denominator = applicable.reduce((s, r) => s + r.weight, 0)
  const numerator = applicable
    .filter((r) => r.status === 'approved')
    .reduce((s, r) => s + r.weight, 0)
  const mandatory = applicable.filter((r) => r.obligation === 'mandatory' || r.obligation === 'prohibited')
  const mandatoryDone = mandatory.filter((r) => r.status === 'approved').length
  const blockers = applicable
    .filter((r) => (r.obligation === 'mandatory' || r.obligation === 'prohibited') && r.status !== 'approved')
    .map((r) => `${r.clauseId}: ${r.status}`)

  if (denominator === 0) {
    return {
      percent: null,
      label: 'Insufficient requirements',
      numerator: 0,
      denominator: 0,
      mandatoryDone,
      mandatoryTotal: mandatory.length,
      blockers,
      formula: '100 × approved applicable weight / total applicable weight',
    }
  }

  const percent = Math.round((100 * numerator) / denominator)
  return {
    percent,
    label: `${percent}%`,
    numerator,
    denominator,
    mandatoryDone,
    mandatoryTotal: mandatory.length,
    blockers,
    formula: `100 × ${numerator} / ${denominator} = ${percent}%`,
  }
}