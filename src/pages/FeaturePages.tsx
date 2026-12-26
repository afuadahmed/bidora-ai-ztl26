import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { gapsForOpportunity } from '../domain/compliance'
import { formatCountdown, hoursUntil } from '../domain/dates'
import { validateBudget, formatMoney } from '../domain/budget'
import { computeReadiness } from '../domain/readiness'
import { READINESS_SAMPLE_OPP, SAMPLE_RFP_TEXT } from '../domain/seed'
import { runAnalyst, runReviewer } from '../nlp/pipeline'
import { useStore } from '../store'

export function IntakePage() {
  const { state, analyzeSampleRfp } = useStore()
  const [params] = useSearchParams()
  const [result, setResult] = useState<ReturnType<typeof runAnalyst> | null>(null)
  const [text, setText] = useState(SAMPLE_RFP_TEXT)

  useEffect(() => {
    if (params.get('sample') === '1') setText(SAMPLE_RFP_TEXT)
  }, [params])

  return (
    <Page title="Intake (F1)">
      <ResetLink feature="f1" />
      <p>Paste or edit RFP source text (synthetic). Engine: local segmentation + rule classifier.</p>
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={10} style={{ width: '100%' }} />
      <button
        type="button"
        className="btn"
        onClick={() => {
          const r = params.get('sample') === '1' ? analyzeSampleRfp() : runAnalyst(text)
          setResult(r)
        }}
      >
        Analyze sample RFP
      </button>
      {result && (
        <section>
          <p>
            Deadline hint: {state.opportunities.find((o) => o.reference === 'RFP-001')?.deadline} · Ceiling:{' '}
            {result.ceiling ?? 'USD 50,000'}
          </p>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Obligation</th>
                <th>Category</th>
                <th>Excerpt</th>
              </tr>
            </thead>
            <tbody>
              {result.clauses.map((c) => (
                <tr key={c.clauseId}>
                  <td>{c.clauseId}</td>
                  <td>{c.obligation}</td>
                  <td>{c.category}</td>
                  <td>{c.excerpt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </Page>
  )
}

export function CompliancePage() {
  const { state } = useStore()
  const [params] = useSearchParams()
  const oppRef = params.get('opp') ?? 'RFP-001'
  const gaps = gapsForOpportunity(state, oppRef)

  return (
    <Page title="Compliance matrix (F2)">
      <p>Opportunity: {oppRef}</p>
      <button type="button" className="btn" onClick={() => {}}>
        Check compliance on {oppRef}
      </button>
      <ul>
        {gaps.map((g) => (
          <li key={g.id}>
            <strong>
              {g.id}: {g.title}
            </strong>{' '}
            (req {g.requirementId}, clause {g.clauseId})
            <ol>
              {g.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          </li>
        ))}
      </ul>
      {gaps.length === 0 && <p>No synthetic gaps for this reference.</p>}
    </Page>
  )
}

export function WriterPage() {
  const { state, generateTechnicalApproach } = useStore()
  const section = state.sections.find((s) => s.id === 'sec-generated')

  return (
    <Page title="Writer (F3)">
      <button type="button" className="btn" onClick={() => generateTechnicalApproach()}>
        Generate technical approach
      </button>
      {section && (
        <article style={{ background: '#fff', padding: '1rem', marginTop: '1rem', border: '1px solid var(--border)' }}>
          <h3>{section.title}</h3>
          <pre style={{ whiteSpace: 'pre-wrap' }}>{section.content}</pre>
          <p>Citations: {section.citations.join(', ') || '—'}</p>
          <p>{section.gaps.join(' ')}</p>
        </article>
      )}
    </Page>
  )
}

export function ReadinessPage() {
  const { state, approveReviewedMandatory, setRole } = useStore()
  const r = computeReadiness(state.requirements, READINESS_SAMPLE_OPP)
  const [msg, setMsg] = useState('')

  return (
    <Page title="Readiness (F4)">
      <p>Sample opportunity: RFP-AMEND-1 (four mandatory items @ weight 5)</p>
      <p>
        Readiness: <strong>{r.label}</strong> — {r.formula}
      </p>
      <p>Mandatory blockers: {r.blockers.join('; ') || 'none listed'}</p>
      <button
        type="button"
        className="btn"
        onClick={() => {
          setRole('reviewer', 'u-rev')
          const res = approveReviewedMandatory()
          setMsg(res.ok ? 'Approved M3 — expect 75% if was 50%' : 'Denied: switch to reviewer role via /demo-user')
        }}
      >
        Approve reviewed item as sample reviewer
      </button>
      {msg && <p>{msg}</p>}
    </Page>
  )
}

export function BudgetPage() {
  const { state } = useStore()
  const bud = state.budgets.find((b) => b.opportunityId === 'opp-grant-002')!
  const [v, setV] = useState<ReturnType<typeof validateBudget> | null>(null)

  return (
    <Page title="Budget (F5)">
      <button type="button" className="btn" onClick={() => setV(validateBudget(bud))}>
        Validate budget for GRANT-002
      </button>
      {v && (
        <p>
          Requested {formatMoney(v.requestedMinor, v.currency)} against ceiling {formatMoney(v.ceilingMinor, v.currency)}
          {v.excessMinor > 0 && (
            <>
              , excess <strong>{formatMoney(v.excessMinor, v.currency)}</strong>
            </>
          )}
        </p>
      )}
    </Page>
  )
}

export function TasksPage() {
  const { state, assignTask, setRole } = useStore()
  const task = state.tasks.find((t) => t.id === 'task-tender-unassigned')!
  const [assignee, setAssignee] = useState('u-wri-a')
  const [note, setNote] = useState('')

  return (
    <Page title="Tasks (F6)">
      <p>{task.title}</p>
      <label>
        Assignee{' '}
        <select value={assignee} onChange={(e) => setAssignee(e.target.value)}>
          <option value="u-wri-a">Writer A</option>
          <option value="u-wri-b">Writer B</option>
        </select>
      </label>{' '}
      <button
        type="button"
        className="btn"
        onClick={() => {
          setRole('manager')
          const ok = assignTask(task.id, assignee)
          setNote(ok.ok ? `Saved — owner ${assignee}` : 'Manager role required')
        }}
      >
        Save assignment
      </button>
      <p>Current owner: {task.assigneeId ?? 'unassigned'}</p>
      <p>Requirement: {task.requirementId}</p>
      <ul>
        {task.logs.map((l) => (
          <li key={l.id}>
            {l.at}: {l.text}
          </li>
        ))}
      </ul>
      {note && <p>{note}</p>}
    </Page>
  )
}

export function SubmissionsPage() {
  const { state } = useStore()
  const [urgentOnly, setUrgentOnly] = useState(false)
  const rows = state.opportunities.filter((o) => {
    if (!urgentOnly) return true
    return hoursUntil(o.deadline) <= 72
  })
  const overdue = state.opportunities.filter((o) => hoursUntil(o.deadline) < 0)

  return (
    <Page title="Submissions (F7)">
      <button type="button" className="btn" onClick={() => setUrgentOnly(true)}>
        Urgent
      </button>
      <table className="table">
        <thead>
          <tr>
            <th>Ref</th>
            <th>Countdown</th>
            <th>Channel</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((o) => (
            <tr key={o.id}>
              <td>{o.reference}</td>
              <td className={hoursUntil(o.deadline) <= 72 ? 'warn' : ''}>{formatCountdown(o.deadline, o.timezone)}</td>
              <td>{o.channel}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Overdue</h3>
      <ul>
        {overdue.map((o) => (
          <li key={o.id}>
            {o.reference}: {formatCountdown(o.deadline, o.timezone)}
          </li>
        ))}
      </ul>
    </Page>
  )
}

export function ReviewPage() {
  const { state } = useStore()
  const [findings, setFindings] = useState<ReturnType<typeof runReviewer>['findings'] | null>(null)

  return (
    <Page title="Review (F8)">
      <button type="button" className="btn" onClick={() => setFindings(runReviewer(state, 'opp-rfp-001').findings)}>
        Review sample draft
      </button>
      {findings?.map((f) => (
        <div key={f.clauseId} style={{ border: '1px solid var(--border)', padding: '0.75rem', marginTop: '0.5rem' }}>
          <p>
            <strong>{f.severity}</strong> — {f.reason}
          </p>
          <p>Next: {f.nextAction}</p>
        </div>
      ))}
    </Page>
  )
}

export function ExportPage() {
  const { state } = useStore()
  const opp = state.opportunities.find((o) => o.id === 'opp-export-ready')!
  const [preview, setPreview] = useState('')

  const buildMd = () => {
    const sec = state.sections.find((s) => s.opportunityId === opp.id)
    const reqs = state.requirements.filter((r) => r.opportunityId === opp.id)
    return `# ${opp.title}\n\n## Proposal\n${sec?.content ?? 'TBD'}\n\n## Requirement coverage\n${reqs.map((r) => `- ${r.clauseId}: ${r.status}`).join('\n')}\n\n## Citations\n${sec?.citations.join(', ') ?? ''}\n\n_Watermarked draft — Bidora AI_`
  }

  return (
    <Page title="Export (F9)">
      <button
        type="button"
        className="btn"
        onClick={() => setPreview(buildMd())}
        disabled={!opp.approvedForExport}
      >
        Generate package on approved sample
      </button>
      {!opp.approvedForExport && <p>Sample export uses RFP-EXPORT approved opportunity.</p>}
      {preview && (
        <>
          <pre style={{ whiteSpace: 'pre-wrap', background: '#fff', padding: '1rem' }}>{preview}</pre>
          <a
            className="btn secondary"
            download="bidora-package.md"
            href={`data:text/markdown,${encodeURIComponent(preview)}`}
          >
            Download Markdown
          </a>
        </>
      )}
    </Page>
  )
}

export function AdminPage() {
  const { state, saveSettings } = useStore()
  const [reminders, setReminders] = useState(state.settings.remindersEnabled)
  const [msg, setMsg] = useState('')

  return (
    <Page title="Admin (F10)">
      <label>
        <input type="checkbox" checked={reminders} onChange={(e) => setReminders(e.target.checked)} /> Optional reminders
      </label>{' '}
      <button
        type="button"
        className="btn"
        onClick={() => {
          const r = saveSettings(reminders)
          setMsg(r.ok ? 'Saved — see /audit' : 'Admin role required — open /demo-admin')
        }}
      >
        Save
      </button>
      <p>{msg}</p>
      <p>
        Last update: {state.settings.updatedAt ?? 'seed only'} by {state.settings.updatedBy ?? '—'}
      </p>
      <Link to="/audit">Open audit timeline</Link>
    </Page>
  )
}

function Page({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2>{title}</h2>
      {children}
    </div>
  )
}

function ResetLink({ feature }: { feature: string }) {
  return (
    <p>
      <button type="button" className="btn secondary" onClick={() => window.location.reload()}>
        Reset example
      </button>{' '}
      ({feature})
    </p>
  )
}