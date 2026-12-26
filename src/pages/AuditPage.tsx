import { useMemo } from 'react'
import { mandatoryRecall } from '../nlp/evaluation'
import { useStore } from '../store'

export function AuditPage() {
  const { state, runEvaluation } = useStore()
  const stats = useMemo(() => {
    if (!state.evaluations.length) return null
    const pass = state.evaluations.filter((e) => e.pass).length
    return { pass, total: state.evaluations.length, rate: pass / state.evaluations.length }
  }, [state.evaluations])
  const recall = useMemo(() => mandatoryRecall(state.evaluations), [state.evaluations])

  const exportCsv = () => {
    const rows = [['id', 'timestamp', 'actor', 'role', 'entity', 'action', 'change', 'outcome', 'correlationId']]
    for (const e of state.audit) {
      rows.push([
        e.id,
        e.timestamp,
        e.actorId,
        e.role,
        e.entity,
        e.action,
        e.change.replace(/,/g, ';'),
        e.outcome,
        e.correlationId,
      ])
    }
    const csv = rows.map((r) => r.map(csvEscape).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'bidora-audit.csv'
    a.click()
  }

  return (
    <div>
      <h2>Audit timeline</h2>
      <button type="button" className="btn" onClick={() => runEvaluation()}>
        Run AI Evaluation
      </button>
      {stats && (
        <p>
          Observed pass rate: {(stats.rate * 100).toFixed(1)}% ({stats.pass}/{stats.total}) — target metrics are hypotheses,
          not guarantees.
        </p>
      )}
      {state.evaluations.length > 0 && (
        <>
          <p>
            Mandatory classification recall (labelled subset): {(recall.recall * 100).toFixed(0)}% — false negatives:{' '}
            {recall.falseNegatives.join(', ') || 'none'}
          </p>
          <table className="table">
            <thead>
              <tr>
                <th>Case</th>
                <th>Expected</th>
                <th>Observed</th>
                <th>Engine</th>
                <th>Pass</th>
              </tr>
            </thead>
            <tbody>
              {state.evaluations.map((e) => (
                <tr key={e.id}>
                  <td>{e.caseId}</td>
                  <td>{e.expected}</td>
                  <td>{e.observed}</td>
                  <td>{e.engine}</td>
                  <td>{e.pass ? 'pass' : 'fail'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
      <button type="button" className="btn secondary" onClick={exportCsv}>
        Export CSV
      </button>
      <table className="table" style={{ marginTop: '1rem' }}>
        <thead>
          <tr>
            <th>Time</th>
            <th>Actor</th>
            <th>Action</th>
            <th>Change</th>
            <th>Synthetic</th>
          </tr>
        </thead>
        <tbody>
          {state.audit.slice(0, 50).map((e) => (
            <tr key={e.id}>
              <td>{e.timestamp}</td>
              <td>
                {e.actorId} ({e.role})
              </td>
              <td>{e.action}</td>
              <td>{e.change}</td>
              <td>{e.synthetic ? 'seed' : 'live'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function csvEscape(v: string) {
  if (/^[=+\-@]/.test(v)) return `"'${v.replace(/"/g, '""')}"`
  return `"${v.replace(/"/g, '""')}"`
}