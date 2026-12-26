import { Link } from 'react-router-dom'

const claims = [
  { id: 'F1', title: 'Extract requirements', path: '/app/intake?sample=1', action: 'Analyze sample RFP', expected: 'Classified clauses, USD 50,000 ceiling', built: true },
  { id: 'F2', title: 'Detect compliance gaps', path: '/app/compliance?opp=RFP-001', action: 'Check compliance on RFP-001', expected: 'Missing registration + expired evidence IDs', built: true },
  { id: 'F3', title: 'Draft with citations', path: '/app/writer', action: 'Generate technical approach', expected: 'KB-002 citation + evidence gap', built: true },
  { id: 'F4', title: 'Explain readiness', path: '/app/readiness', action: 'Approve reviewed item', expected: '50% → 75% formula shown', built: true },
  { id: 'F5', title: 'Check budget', path: '/app/budget', action: 'Validate GRANT-002', expected: '$28k vs $25k excess $3k', built: true },
  { id: 'F6', title: 'Assign work', path: '/app/tasks', action: 'Assign Writer A + Save', expected: 'Owner + log updated', built: true },
  { id: 'F7', title: 'Track deadlines', path: '/app/submissions', action: 'Urgent', expected: '≤72h countdowns + overdue', built: true },
  { id: 'F8', title: 'Review proposal', path: '/app/review', action: 'Review sample draft', expected: '100 projects flagged', built: true },
  { id: 'F9', title: 'Export response', path: '/app/export', action: 'Generate package', expected: 'Markdown download', built: true },
  { id: 'F10', title: 'Admin audit', path: '/admin', action: 'Toggle reminder + Save', expected: 'Audit event at /audit', built: true },
]

export function FeaturesPage() {
  return (
    <div>
      <h2>Feature contract</h2>
      <p>Build status from source in this deployment. Verification: run controls and compare to expected results.</p>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Claim</th>
            <th>Link</th>
            <th>Instructions</th>
            <th>Expected</th>
            <th>Build</th>
            <th>Verification</th>
          </tr>
        </thead>
        <tbody>
          {claims.map((c) => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.title}</td>
              <td>
                <Link to={c.path}>Open</Link>
              </td>
              <td>{c.action}</td>
              <td>{c.expected}</td>
              <td>{c.built ? 'Built' : 'Not built'}</td>
              <td>Manual + /audit evaluation</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}