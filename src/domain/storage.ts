import { createSeedState } from './seed'
import type { AppState } from './types'

const KEY = 'bidora-ai-state-v1'
const SESSION = 'bidora-ai-session'

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(storageKey())
    if (!raw) return createSeedState()
    const parsed = JSON.parse(raw) as AppState
    if (!parsed.version || !parsed.tenantId) return createSeedState()
    return parsed
  } catch {
    return createSeedState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(storageKey(), JSON.stringify(state))
}

export function resetState(): AppState {
  const fresh = createSeedState()
  saveState(fresh)
  return fresh
}

export function storageKey(): string {
  let sid = sessionStorage.getItem(SESSION)
  if (!sid) {
    sid = `sess-${Math.random().toString(36).slice(2, 10)}`
    sessionStorage.setItem(SESSION, sid)
  }
  return `${KEY}:${sid}`
}

export function clearMemory(state: AppState): AppState {
  return { ...state, importedTexts: {}, agentRuns: [] }
}