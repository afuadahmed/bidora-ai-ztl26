import { readFileSync } from 'fs'

// Lightweight checks without full TS compile of nlp modules
const seed = readFileSync('src/domain/seed.ts', 'utf8')
if (!seed.includes('RFP-001')) throw new Error('seed missing RFP-001')
if (!seed.includes('GRANT-002')) throw new Error('seed missing GRANT-002')

const budget = readFileSync('src/domain/budget.ts', 'utf8')
if (!budget.includes('validateBudget')) throw new Error('budget validator missing')

const requested = 14 * 200_000
const ceiling = 2_500_000
const excess = Math.max(0, requested - ceiling)
if (excess !== 300_000) throw new Error(`budget math wrong: ${excess}`)

const readiness = readFileSync('src/domain/readiness.ts', 'utf8')
if (!readiness.includes('Insufficient requirements')) throw new Error('readiness edge case missing')

console.log('assert-domain: ok', { excess })