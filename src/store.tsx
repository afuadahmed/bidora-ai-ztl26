import { createContext, useContext, useMemo, useSyncExternalStore } from 'react'
import { canAct, logAudit } from './domain/audit'
import { loadState, resetState, saveState, clearMemory } from './domain/storage'
import { SAMPLE_RFP_TEXT, READINESS_SAMPLE_OPP } from './domain/seed'
import { runAnalyst, runWriter } from './nlp/pipeline'
import { runAiEvaluation } from './nlp/evaluation'
import type { AppState, Role } from './domain/types'

type Listener = () => void
let state = loadState()
const listeners = new Set<Listener>()

function emit() {
  saveState(state)
  listeners.forEach((l) => l())
}

function subscribe(listener: Listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return state
}

function setState(updater: (s: AppState) => AppState) {
  state = updater(state)
  emit()
}

const StoreContext = createContext<ReturnType<typeof buildActions> | null>(null)

function buildActions() {
  return {
    getState: () => state,
    subscribe,
    setRole: (role: Role, userId?: string) => {
      setState((s) => ({
        ...s,
        currentRole: role,
        currentUserId: userId ?? s.users.find((u) => u.role === role)?.id ?? s.currentUserId,
        demoBanner: true,
      }))
    },
    resetAll: () => {
      state = resetState()
      emit()
    },
    resetExample: (feature: string) => {
      setState((s) => {
        const next = { ...s }
        if (feature === 'f1') {
          next.importedTexts = { ...next.importedTexts, 'opp-rfp-001': SAMPLE_RFP_TEXT }
        }
        if (feature === 'f4') {
          next.requirements = next.requirements.map((r) =>
            r.opportunityId === READINESS_SAMPLE_OPP && r.clauseId === 'M3'
              ? { ...r, status: 'reviewed' }
              : r.opportunityId === READINESS_SAMPLE_OPP && r.clauseId === 'M3'
                ? r
                : r,
          )
        }
        return next
      })
    },
    analyzeSampleRfp: () => {
      const text = SAMPLE_RFP_TEXT
      const result = runAnalyst(text)
      setState((s) => {
        logAudit(s, {
          actorId: s.currentUserId,
          role: s.currentRole,
          entity: 'opp-rfp-001',
          action: 'analyze',
          change: `Extracted ${result.clauses.length} clauses`,
          source: 'local-analyst',
          outcome: 'ok',
          correlationId: `run-${Date.now()}`,
        })
        s.agentRuns.unshift({
          id: `run-${Date.now()}`,
          engine: result.engine,
          steps: result.steps,
          at: new Date().toISOString(),
          opportunityId: 'opp-rfp-001',
        })
        s.importedTexts['opp-rfp-001'] = text
        return { ...s }
      })
      return result
    },
    approveReviewedMandatory: () => {
      if (!canAct(state.currentRole, 'approve-requirement')) return { ok: false, reason: 'role' }
      setState((s) => {
        const reqs = s.requirements.map((r) =>
          r.opportunityId === READINESS_SAMPLE_OPP && r.clauseId === 'M3' && r.status === 'reviewed'
            ? { ...r, status: 'approved' as const }
            : r,
        )
        logAudit(s, {
          actorId: s.currentUserId,
          role: s.currentRole,
          entity: READINESS_SAMPLE_OPP,
          action: 'approve-requirement',
          change: 'M3 approved',
          source: 'human',
          outcome: 'ok',
          correlationId: `apr-${Date.now()}`,
        })
        return { ...s, requirements: reqs }
      })
      return { ok: true }
    },
    assignTask: (taskId: string, assigneeId: string) => {
      if (!canAct(state.currentRole, 'assign')) return { ok: false }
      setState((s) => {
        const tasks = s.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                assigneeId,
                logs: [
                  ...t.logs,
                  {
                    id: `log-${Date.now()}`,
                    at: new Date().toISOString(),
                    actorId: s.currentUserId,
                    text: `Assigned to ${assigneeId}`,
                  },
                ],
              }
            : t,
        )
        logAudit(s, {
          actorId: s.currentUserId,
          role: s.currentRole,
          entity: taskId,
          action: 'assign',
          change: assigneeId,
          source: 'ui',
          outcome: 'ok',
          correlationId: `task-${Date.now()}`,
        })
        return { ...s, tasks }
      })
      return { ok: true }
    },
    generateTechnicalApproach: () => {
      const out = runWriter(state, 'opp-rfp-001', 'Technical methodology')
      setState((s) => {
        const sections = s.sections.filter((x) => x.id !== 'sec-generated')
        sections.push({
          id: 'sec-generated',
          opportunityId: 'opp-rfp-001',
          title: 'Technical methodology',
          content: out.content,
          citations: out.citations,
          gaps: out.gaps,
          revisedAt: new Date().toISOString(),
        })
        s.agentRuns.unshift({
          id: `run-w-${Date.now()}`,
          engine: out.engine,
          steps: out.steps,
          at: new Date().toISOString(),
          opportunityId: 'opp-rfp-001',
        })
        return { ...s, sections }
      })
      return out
    },
    saveSettings: (remindersEnabled: boolean) => {
      if (state.currentRole !== 'admin') return { ok: false }
      setState((s) => {
        const settings = {
          remindersEnabled,
          updatedAt: new Date().toISOString(),
          updatedBy: s.currentUserId,
        }
        logAudit(s, {
          actorId: s.currentUserId,
          role: 'admin',
          entity: 'settings',
          action: 'update',
          change: `remindersEnabled=${remindersEnabled}`,
          source: 'admin',
          outcome: 'saved',
          correlationId: `set-${Date.now()}`,
        })
        return { ...s, settings }
      })
      return { ok: true }
    },
    runEvaluation: () => {
      const evals = runAiEvaluation()
      setState((s) => ({ ...s, evaluations: evals }))
      return evals
    },
    clearMem: () => setState((s) => clearMemory(s)),
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  const actions = useMemo(() => buildActions(), [])
  return <StoreContext.Provider value={actions}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('Store missing')
  const snap = useSyncExternalStore(ctx.subscribe, ctx.getState, ctx.getState)
  return { state: snap, ...ctx }
}

export function useStoreActions() {
  return useStore()
}