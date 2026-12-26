export type Role = 'manager' | 'writer' | 'finance' | 'reviewer' | 'admin' | 'viewer'

export type Obligation = 'mandatory' | 'recommended' | 'informational' | 'conditional' | 'prohibited'

export type OppStatus =
  | 'Discovered'
  | 'Qualified'
  | 'Drafting'
  | 'Review'
  | 'Ready'
  | 'Submitted'
  | 'Won'
  | 'Lost'
  | 'Withdrawn'

export type ReqStatus = 'open' | 'accepted' | 'blocked' | 'reviewed' | 'approved' | 'na'

export interface Organization {
  id: string
  name: string
  tenantId: string
}

export interface UserProfile {
  id: string
  name: string
  role: Role
  email: string
}

export interface Opportunity {
  id: string
  tenantId: string
  title: string
  issuer: string
  type: 'RFP' | 'grant' | 'tender'
  reference: string
  currency: string
  ceilingMinor: number
  deadline: string
  timezone: string
  channel: string
  ownerId: string
  status: OppStatus
  sourceText?: string
  approvedForExport?: boolean
}

export interface Requirement {
  id: string
  opportunityId: string
  clauseId: string
  excerpt: string
  section: string
  category: string
  obligation: Obligation
  weight: number
  status: ReqStatus
  ownerId?: string
  dueDate?: string
  evidenceIds: string[]
}

export interface Evidence {
  id: string
  title: string
  type: string
  validityEnd?: string
  approvalStatus: 'approved' | 'pending' | 'rejected' | 'expired'
  source: string
  scope: string[]
}

export interface KnowledgeRecord {
  id: string
  title: string
  body: string
  ownerId: string
  approved: boolean
  reviewDate: string
  expiry?: string
  permittedScopes: string[]
}

export interface ProposalSection {
  id: string
  opportunityId: string
  title: string
  content: string
  citations: string[]
  gaps: string[]
  revisedAt: string
}

export interface TaskItem {
  id: string
  opportunityId: string
  requirementId?: string
  title: string
  assigneeId?: string
  dueDate: string
  status: 'open' | 'done'
  logs: ActivityLog[]
}

export interface ActivityLog {
  id: string
  at: string
  actorId: string
  text: string
}

export interface BudgetLine {
  id: string
  budgetId: string
  description: string
  quantity: number
  unitPriceMinor: number
}

export interface Budget {
  id: string
  opportunityId: string
  currency: string
  ceilingMinor: number
  approved: boolean
  lines: BudgetLine[]
}

export interface ReviewFinding {
  id: string
  opportunityId: string
  clauseId?: string
  severity: 'high' | 'medium' | 'low'
  reason: string
  nextAction: string
}

export interface Settings {
  remindersEnabled: boolean
  updatedAt?: string
  updatedBy?: string
}

export interface AuditEvent {
  id: string
  timestamp: string
  actorId: string
  role: Role
  entity: string
  action: string
  change: string
  source: string
  outcome: string
  approval?: string
  correlationId: string
  synthetic: boolean
}

export interface AgentRun {
  id: string
  engine: string
  steps: string[]
  at: string
  opportunityId?: string
}

export interface EvalResult {
  id: string
  caseId: string
  expected: string
  observed: string
  engine: string
  pass: boolean
  at: string
}

export interface AppState {
  version: number
  tenantId: string
  organization: Organization
  users: UserProfile[]
  currentRole: Role
  currentUserId: string
  opportunities: Opportunity[]
  requirements: Requirement[]
  evidence: Evidence[]
  knowledge: KnowledgeRecord[]
  sections: ProposalSection[]
  tasks: TaskItem[]
  budgets: Budget[]
  findings: ReviewFinding[]
  settings: Settings
  audit: AuditEvent[]
  agentRuns: AgentRun[]
  evaluations: EvalResult[]
  demoBanner: boolean
  importedTexts: Record<string, string>
}