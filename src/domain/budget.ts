import type { Budget } from './types'

export interface BudgetValidation {
  requestedMinor: number
  ceilingMinor: number
  currency: string
  remainingMinor: number
  excessMinor: number
  valid: boolean
  issues: string[]
}

export function validateBudget(budget: Budget): BudgetValidation {
  const issues: string[] = []
  const requestedMinor = budget.lines.reduce((s, l) => s + l.quantity * l.unitPriceMinor, 0)
  if (budget.lines.some((l) => l.unitPriceMinor < 0)) issues.push('Negative unit price detected')
  const excessMinor = Math.max(0, requestedMinor - budget.ceilingMinor)
  const remainingMinor = Math.max(0, budget.ceilingMinor - requestedMinor)
  const valid = excessMinor === 0 && issues.length === 0 && requestedMinor > 0
  if (requestedMinor > budget.ceilingMinor) {
    issues.push(`Requested exceeds ceiling by ${formatMoney(excessMinor, budget.currency)}`)
  }
  if (!budget.approved && excessMinor === 0) issues.push('Finance approval pending')
  return {
    requestedMinor,
    ceilingMinor: budget.ceilingMinor,
    currency: budget.currency,
    remainingMinor,
    excessMinor,
    valid,
    issues,
  }
}

export function formatMoney(minor: number, currency: string): string {
  const major = minor / 100
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency === 'BDT' ? 'USD' : currency })
    .format(major)
    .replace('$', currency === 'BDT' ? 'BDT ' : '$')
}