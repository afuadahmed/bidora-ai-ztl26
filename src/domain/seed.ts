import { dhakaDeadlinePlusDays } from './dates'
import type { AppState } from './types'

const TENANT = 'tenant-deltabridge-001'

const RFP_SOURCE = `Dhaka Digital Services Initiative — Citizen Portal RFP (Synthetic)
Reference: RFP-001

R1 Applicant must provide valid company registration.
R2 Applicant shall document two comparable projects.
R3 A technical methodology and delivery schedule are required.
R4 Identify the proposed project manager.
R5 Financial offer must not exceed USD 50,000.
R6 Applicant should describe staff training and accessibility.
R7 Applicant must not include unsupported certifications.
R8 Technical and financial responses must be submitted separately.

Submission: simulated portal submission channel.`

export function createSeedState(): AppState {
  const rfpDeadline = dhakaDeadlinePlusDays(7)
  const urgentDeadline = dhakaDeadlinePlusDays(2)
  const tomorrow = dhakaDeadlinePlusDays(1)
  const expired = dhakaDeadlinePlusDays(-3)

  return {
    version: 1,
    tenantId: TENANT,
    organization: { id: 'org-001', name: 'DeltaBridge Solutions', tenantId: TENANT },
    users: [
      { id: 'u-mgr', name: 'Manager Mira', role: 'manager', email: 'mira@deltabridge.demo' },
      { id: 'u-wri-a', name: 'Writer A', role: 'writer', email: 'writera@deltabridge.demo' },
      { id: 'u-wri-b', name: 'Writer B', role: 'writer', email: 'writerb@deltabridge.demo' },
      { id: 'u-fin', name: 'Finance Farid', role: 'finance', email: 'farid@deltabridge.demo' },
      { id: 'u-rev', name: 'Reviewer Riya', role: 'reviewer', email: 'riya@deltabridge.demo' },
      { id: 'u-adm', name: 'Admin Amin', role: 'admin', email: 'amin@deltabridge.demo' },
    ],
    currentRole: 'viewer',
    currentUserId: 'u-mgr',
    demoBanner: true,
    opportunities: [
      {
        id: 'opp-rfp-001',
        tenantId: TENANT,
        title: 'Dhaka Digital Services Initiative — Citizen Portal',
        issuer: 'Dhaka Metropolitan ICT Office (fictional)',
        type: 'RFP',
        reference: 'RFP-001',
        currency: 'USD',
        ceilingMinor: 5_000_000,
        deadline: rfpDeadline,
        timezone: 'Asia/Dhaka',
        channel: 'simulated portal submission',
        ownerId: 'u-mgr',
        status: 'Drafting',
        sourceText: RFP_SOURCE,
        approvedForExport: false,
      },
      {
        id: 'opp-grant-002',
        tenantId: TENANT,
        title: 'Community Digital Inclusion Grant',
        issuer: 'Global Aid Foundation (fictional)',
        type: 'grant',
        reference: 'GRANT-002',
        currency: 'USD',
        ceilingMinor: 2_500_000,
        deadline: dhakaDeadlinePlusDays(21),
        timezone: 'Asia/Dhaka',
        channel: 'grant portal upload',
        ownerId: 'u-mgr',
        status: 'Review',
        approvedForExport: false,
      },
      {
        id: 'opp-tender-003',
        tenantId: TENANT,
        title: 'Municipal IT Support Tender',
        issuer: 'City Procurement Board (fictional)',
        type: 'tender',
        reference: 'TENDER-003',
        currency: 'BDT',
        ceilingMinor: 1_500_000_00,
        deadline: tomorrow,
        timezone: 'Asia/Dhaka',
        channel: 'e-tender box',
        ownerId: 'u-mgr',
        status: 'Qualified',
        approvedForExport: false,
      },
      {
        id: 'opp-active-72h',
        tenantId: TENANT,
        title: 'Regional Health Data Integration',
        issuer: 'Health ICT Unit (fictional)',
        type: 'RFP',
        reference: 'RFP-004',
        currency: 'USD',
        ceilingMinor: 8_000_000,
        deadline: urgentDeadline,
        timezone: 'Asia/Dhaka',
        channel: 'email + portal',
        ownerId: 'u-wri-a',
        status: 'Drafting',
        approvedForExport: false,
      },
      {
        id: 'opp-expired',
        tenantId: TENANT,
        title: 'Archived Parks Kiosk Pilot',
        issuer: 'Parks Dept (fictional)',
        type: 'tender',
        reference: 'TENDER-OLD',
        currency: 'USD',
        ceilingMinor: 100_000_00,
        deadline: expired,
        timezone: 'Asia/Dhaka',
        channel: 'portal',
        ownerId: 'u-mgr',
        status: 'Withdrawn',
        approvedForExport: false,
      },
      {
        id: 'opp-export-ready',
        tenantId: TENANT,
        title: 'Approved Export Sample — Library CMS',
        issuer: 'National Library (fictional)',
        type: 'RFP',
        reference: 'RFP-EXPORT',
        currency: 'USD',
        ceilingMinor: 3_000_000,
        deadline: dhakaDeadlinePlusDays(14),
        timezone: 'Asia/Dhaka',
        channel: 'portal',
        ownerId: 'u-mgr',
        status: 'Ready',
        approvedForExport: true,
      },
      {
        id: 'opp-amend',
        tenantId: TENANT,
        title: 'Amended Cybersecurity Assessment',
        issuer: 'Finance Ministry (fictional)',
        type: 'RFP',
        reference: 'RFP-AMEND-1',
        currency: 'USD',
        ceilingMinor: 4_000_000,
        deadline: dhakaDeadlinePlusDays(10),
        timezone: 'Asia/Dhaka',
        channel: 'portal',
        ownerId: 'u-mgr',
        status: 'Review',
        approvedForExport: false,
      },
      {
        id: 'opp-discovered',
        tenantId: TENANT,
        title: 'NGO Learning Platform EOI',
        issuer: 'Education Trust (fictional)',
        type: 'grant',
        reference: 'GRANT-EOI',
        currency: 'USD',
        ceilingMinor: 1_200_000,
        deadline: dhakaDeadlinePlusDays(30),
        timezone: 'Asia/Dhaka',
        channel: 'EOI form',
        ownerId: 'u-mgr',
        status: 'Discovered',
        approvedForExport: false,
      },
    ],
    evidence: [
      {
        id: 'EVID-REG-MISSING',
        title: 'Company registration (missing)',
        type: 'registration',
        approvalStatus: 'pending',
        source: 'synthetic gap',
        scope: ['RFP-001'],
      },
      {
        id: 'EVID-EXP-PROJECTS',
        title: 'Comparable projects proof',
        type: 'experience',
        validityEnd: dhakaDeadlinePlusDays(-30),
        approvalStatus: 'expired',
        source: 'synthetic expired',
        scope: ['RFP-001'],
      },
      {
        id: 'EVID-METH',
        title: 'Approved methodology pack',
        type: 'methodology',
        validityEnd: dhakaDeadlinePlusDays(180),
        approvalStatus: 'approved',
        source: 'internal',
        scope: ['RFP-001', 'RFP-EXPORT'],
      },
      {
        id: 'EVID-PM',
        title: 'PM CV (unverified staffing)',
        type: 'staffing',
        approvalStatus: 'pending',
        source: 'draft cv',
        scope: ['RFP-001'],
      },
      ...Array.from({ length: 8 }, (_, i) => ({
        id: `EVID-MISC-${i + 1}`,
        title: `Synthetic evidence record ${i + 1}`,
        type: 'general',
        approvalStatus: 'approved' as const,
        source: 'synthetic',
        scope: ['GRANT-002'],
      })),
    ],
    knowledge: [
      {
        id: 'KB-001',
        title: 'DeltaBridge profile',
        body: 'DeltaBridge Solutions is a fictional 35-person IT consultancy based in Dhaka serving NGOs and public sector digital transformation.',
        ownerId: 'u-adm',
        approved: true,
        reviewDate: dhakaDeadlinePlusDays(-10),
        permittedScopes: ['all'],
      },
      {
        id: 'KB-002',
        title: 'Discovery-design-implementation-handover methodology',
        body: 'Our methodology follows discovery workshops, service design, iterative implementation sprints, user acceptance testing, and structured handover with training.',
        ownerId: 'u-wri-a',
        approved: true,
        reviewDate: dhakaDeadlinePlusDays(-5),
        permittedScopes: ['RFP-001', 'RFP-EXPORT'],
      },
      {
        id: 'KB-003',
        title: 'Project Alpha description',
        body: 'Project Alpha delivered a citizen feedback portal for a municipal client with accessibility compliance and bilingual content.',
        ownerId: 'u-wri-a',
        approved: true,
        reviewDate: dhakaDeadlinePlusDays(-20),
        permittedScopes: ['RFP-001'],
      },
      {
        id: 'KB-004',
        title: 'Project Beta description',
        body: 'Project Beta modernized document workflows for an NGO grant office with audit trails.',
        ownerId: 'u-wri-b',
        approved: true,
        reviewDate: dhakaDeadlinePlusDays(-15),
        permittedScopes: ['RFP-001'],
      },
      {
        id: 'KB-005',
        title: 'Quality checks',
        body: 'Quality assurance includes peer review, automated linting, security scanning, and accessibility checks against WCAG 2.1 AA targets.',
        ownerId: 'u-rev',
        approved: true,
        reviewDate: dhakaDeadlinePlusDays(-8),
        permittedScopes: ['all'],
      },
      {
        id: 'KB-006',
        title: 'Accessibility approach',
        body: 'We embed inclusive design, screen reader testing, and local language support in delivery schedules.',
        ownerId: 'u-wri-a',
        approved: true,
        reviewDate: dhakaDeadlinePlusDays(-6),
        permittedScopes: ['GRANT-002'],
      },
      {
        id: 'KB-007',
        title: 'Staff training plan',
        body: 'Training covers administrators, content editors, and helpdesk staff with train-the-trainer materials.',
        ownerId: 'u-wri-b',
        approved: true,
        reviewDate: dhakaDeadlinePlusDays(-4),
        permittedScopes: ['RFP-001'],
      },
      {
        id: 'KB-008',
        title: 'Budget approval policy',
        body: 'All grants require finance approval before submission; variances above 5% trigger blocker.',
        ownerId: 'u-fin',
        approved: true,
        reviewDate: dhakaDeadlinePlusDays(-12),
        permittedScopes: ['GRANT-002'],
      },
    ],
    requirements: buildRequirements(rfpDeadline),
    sections: [
      {
        id: 'sec-rfp-draft',
        opportunityId: 'opp-rfp-001',
        title: 'Technical approach (sample)',
        content:
          'We have completed 100 projects worldwide. Our approach uses discovery and implementation phases.',
        citations: [],
        gaps: ['unsupported numeric claim'],
        revisedAt: new Date().toISOString(),
      },
      {
        id: 'sec-export',
        opportunityId: 'opp-export-ready',
        title: 'Approved technical volume',
        content: 'Library CMS delivery per KB-002 with quality checks from KB-005.',
        citations: ['KB-002', 'KB-005'],
        gaps: [],
        revisedAt: new Date().toISOString(),
      },
    ],
    tasks: buildTasks(tomorrow),
    budgets: [
      {
        id: 'bud-grant-002',
        opportunityId: 'opp-grant-002',
        currency: 'USD',
        ceilingMinor: 2_500_000,
        approved: false,
        lines: [
          ...Array.from({ length: 10 }, (_, i) => ({
            id: `bl-g2-${i}`,
            budgetId: 'bud-grant-002',
            description: `Work package ${i + 1}`,
            quantity: 1,
            unitPriceMinor: 200_000,
          })),
          ...Array.from({ length: 4 }, (_, i) => ({
            id: `bl-g2-x-${i}`,
            budgetId: 'bud-grant-002',
            description: `Extended activity ${i + 1}`,
            quantity: 1,
            unitPriceMinor: 200_000,
          })),
        ],
      },
      {
        id: 'bud-rfp-001',
        opportunityId: 'opp-rfp-001',
        currency: 'USD',
        ceilingMinor: 5_000_000,
        approved: false,
        lines: [
          { id: 'bl-r1', budgetId: 'bud-rfp-001', description: 'Discovery', quantity: 1, unitPriceMinor: 800_000 },
        ],
      },
      {
        id: 'bud-export',
        opportunityId: 'opp-export-ready',
        currency: 'USD',
        ceilingMinor: 3_000_000,
        approved: true,
        lines: [
          { id: 'bl-e1', budgetId: 'bud-export', description: 'Implementation', quantity: 1, unitPriceMinor: 2_500_000 },
        ],
      },
    ],
    findings: [
      {
        id: 'find-100',
        opportunityId: 'opp-rfp-001',
        clauseId: 'R2',
        severity: 'high',
        reason: 'Unsupported claim of 100 completed projects without approved evidence.',
        nextAction: 'Revise to cite KB-003/KB-004 or mark [Evidence required].',
      },
    ],
    settings: { remindersEnabled: true },
    audit: [
      {
        id: 'aud-seed-1',
        timestamp: new Date().toISOString(),
        actorId: 'system',
        role: 'admin',
        entity: 'tenant',
        action: 'seed',
        change: 'Synthetic baseline loaded',
        source: 'seed',
        outcome: 'ok',
        correlationId: 'seed-init',
        synthetic: true,
      },
    ],
    agentRuns: [],
    evaluations: [],
    importedTexts: {},
  }
}

function buildRequirements(_rfpDeadline: string) {
  const reqs = [
    clause('req-r1', 'opp-rfp-001', 'R1', 'Applicant must provide valid company registration.', 'eligibility', 'mandatory', 'blocked', []),
    clause('req-r2', 'opp-rfp-001', 'R2', 'Applicant shall document two comparable projects.', 'technical', 'mandatory', 'blocked', ['EVID-EXP-PROJECTS']),
    clause('req-r3', 'opp-rfp-001', 'R3', 'A technical methodology and delivery schedule are required.', 'technical', 'mandatory', 'approved', ['EVID-METH']),
    clause('req-r4', 'opp-rfp-001', 'R4', 'Identify the proposed project manager.', 'staffing', 'mandatory', 'open', ['EVID-PM']),
    clause('req-r5', 'opp-rfp-001', 'R5', 'Financial offer must not exceed USD 50,000.', 'finance', 'mandatory', 'accepted', []),
    clause('req-r6', 'opp-rfp-001', 'R6', 'Applicant should describe staff training and accessibility.', 'deliverables', 'recommended', 'open', []),
    clause('req-r7', 'opp-rfp-001', 'R7', 'Applicant must not include unsupported certifications.', 'compliance', 'prohibited', 'approved', []),
    clause('req-r8', 'opp-rfp-001', 'R8', 'Technical and financial responses must be submitted separately.', 'formatting', 'mandatory', 'accepted', []),
    // F4 sample readiness opp
    clause('req-f4-1', 'opp-amend', 'M1', 'Mandatory security controls documented', 'technical', 'mandatory', 'approved', []),
    clause('req-f4-2', 'opp-amend', 'M2', 'Data residency statement', 'compliance', 'mandatory', 'approved', []),
    clause('req-f4-3', 'opp-amend', 'M3', 'Incident response plan reviewed', 'technical', 'mandatory', 'reviewed', []),
    clause('req-f4-4', 'opp-amend', 'M4', 'Pen test evidence current', 'evidence', 'mandatory', 'blocked', []),
  ]
  const grantReqs = ['eligibility', 'beneficiaries', 'outcomes', 'indicators', 'sustainability'].map((c, i) =>
    clause(`req-g2-${i}`, 'opp-grant-002', `G${i + 1}`, `${c} narrative required`, c, 'mandatory', 'accepted', []),
  )
  const tenderReqs = [
    clause('req-t3-1', 'opp-tender-003', 'T1', 'Certificate validity attestation', 'compliance', 'mandatory', 'open', []),
    clause('req-t3-2', 'opp-tender-003', 'T2', 'Price schedule complete', 'finance', 'mandatory', 'open', []),
    clause('req-t3-3', 'opp-tender-003', 'T3', 'Required forms signed', 'formatting', 'mandatory', 'open', []),
  ]
  const filler = Array.from({ length: 14 }, (_, i) =>
    clause(
      `req-fill-${i}`,
      i % 2 === 0 ? 'opp-active-72h' : 'opp-discovered',
      `F${i}`,
      `Synthetic requirement ${i}`,
      'general',
      i % 3 === 0 ? 'recommended' : 'informational',
      'open',
      [],
    ),
  )
  return [...reqs, ...grantReqs, ...tenderReqs, ...filler]
}

function clause(
  id: string,
  opportunityId: string,
  clauseId: string,
  excerpt: string,
  category: string,
  obligation: import('./types').Obligation,
  status: import('./types').ReqStatus,
  evidenceIds: string[],
) {
  const weight =
    obligation === 'mandatory' || obligation === 'prohibited' ? 5 : obligation === 'recommended' ? 2 : 0
  return {
    id,
    opportunityId,
    clauseId,
    excerpt,
    section: 'main',
    category,
    obligation,
    weight,
    status,
    evidenceIds,
  }
}

function buildTasks(tomorrow: string): import('./types').TaskItem[] {
  const tasks: import('./types').TaskItem[] = [
    {
      id: 'task-tender-unassigned',
      opportunityId: 'opp-tender-003',
      requirementId: 'req-t3-1',
      title: 'Complete certificate validity checklist',
      dueDate: tomorrow,
      status: 'open',
      logs: [],
    },
  ]
  for (let i = 2; i <= 12; i++) {
    tasks.push({
      id: `task-${i}`,
      opportunityId: i % 2 === 0 ? 'opp-rfp-001' : 'opp-grant-002',
      title: `Synthetic task ${i}`,
      assigneeId: i % 3 === 0 ? 'u-wri-a' : 'u-mgr',
      dueDate: dhakaDeadlinePlusDays(i),
      status: i > 10 ? 'done' : 'open',
      logs: [],
    })
  }
  return tasks
}

export const SAMPLE_RFP_TEXT = RFP_SOURCE
export const READINESS_SAMPLE_OPP = 'opp-amend'