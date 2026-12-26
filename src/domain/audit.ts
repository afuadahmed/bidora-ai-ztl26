import type { AppState, AuditEvent, Role } from './types'

export function logAudit(
  state: AppState,
  partial: Omit<AuditEvent, 'id' | 'timestamp' | 'synthetic'> & { synthetic?: boolean },
): AuditEvent {
  const ev: AuditEvent = {
    id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    synthetic: partial.synthetic ?? false,
    ...partial,
  }
  state.audit.unshift(ev)
  return ev
}

export function canAct(role: Role, action: string): boolean {
  const matrix: Record<Role, string[]> = {
    manager: ['assign', 'submit', 'approve-readiness'],
    writer: ['edit-draft'],
    finance: ['approve-budget'],
    reviewer: ['approve-evidence', 'approve-requirement'],
    admin: ['settings', 'knowledge', 'reset'],
    viewer: [],
  }
  return matrix[role]?.includes(action) ?? false
}