import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { formatCountdown, hoursUntil } from '../domain/dates'
import { computeReadiness } from '../domain/readiness'
import { gapsForOpportunity } from '../domain/compliance'
import { formatMoney } from '../domain/budget'
import { useStore } from '../store'

type Filter = 'all' | 'blockers' | 'reviews' | 'deadline' | 'pipeline'

export function Dashboard() {
  const { state } = useStore()
  const [filter, setFilter] = useState<Filter>('all')

  const blockers = useMemo(() => {
    return state.opportunities.flatMap((o) => {
      const gaps = gapsForOpportunity(state, o.reference)
      const r = computeReadiness(state.requirements, o.id)
      return gaps.length + (r.blockers.length ? 1 : 0)
    }).reduce((a, b) => a + b, 0)
  }, [state])

  const pendingReviews = state.requirements.filter((r) => r.status === 'reviewed').length
  const avgReadiness = useMemo(() => {
    const vals = state.opportunities.map((o) => computeReadiness(state.requirements, o.id).percent).filter((x) => x !== null) as number[]
    return vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0
  }, [state])

  const pipeline = state.opportunities.filter((o) => !['Won', 'Lost', 'Withdrawn'].includes(o.status))
  const valueByCurrency = pipeline.reduce(
    (acc, o) => {
      acc[o.currency] = (acc[o.currency] ?? 0) + o.ceilingMinor
      return acc
    },
    {} as Record<string, number>,
  )

  const deadlineQueue = state.opportunities.filter((o) => hoursUntil(o.deadline) <= 72 && hoursUntil(o.deadline) >= 0)

  const filtered = useMemo(() => {
    if (filter === 'blockers') return state.opportunities.filter((o) => computeReadiness(state.requirements, o.id).blockers.length > 0)
    if (filter === 'reviews') return state.opportunities.filter((o) => state.requirements.some((r) => r.opportunityId === o.id && r.status === 'reviewed'))
    if (filter === 'deadline') return deadlineQueue
    if (filter === 'pipeline') return pipeline
    return state.opportunities
  }, [filter, state, deadlineQueue, pipeline])

  return (
    <Page title="Bid desk">
      <Metrics
        blockers={blockers}
        pendingReviews={pendingReviews}
        avgReadiness={avgReadiness}
        pipelineCount={pipeline.length}
        deadlineCount={deadlineQueue.length}
        onFilter={setFilter}
        filter={filter}
      />
      <p className="metrics-filter">Showing {filtered.length} opportunities (filter: {filter})</p>
      <table className="table">
        <thead>
          <tr>
            <th>Reference</th>
            <th>Title</th>
            <th>Status</th>
            <th>Readiness</th>
            <th>Deadline</th>
            <th>Value ceiling</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((o) => {
            const r = computeReadiness(state.requirements, o.id)
            const urgent = hoursUntil(o.deadline) <= 72
            return (
              <tr key={o.id}>
                <td>
                  <Link to={`/app/compliance?opp=${o.reference}`}>{o.reference}</Link>
                </td>
                <td>{o.title}</td>
                <td>{o.status}</td>
                <td>{r.label}</td>
                <td className={urgent ? 'warn' : ''}>{formatCountdown(o.deadline, o.timezone)}</td>
                <td>{formatMoney(o.ceilingMinor, o.currency)}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <h3>Pipeline value by currency</h3>
      <ul>
        {Object.entries(valueByCurrency).map(([c, v]) => (
          <li key={c}>
            {c}: {formatMoney(v, c)}
          </li>
        ))}
      </ul>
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

function Metrics(props: {
  blockers: number
  pendingReviews: number
  avgReadiness: number
  pipelineCount: number
  deadlineCount: number
  filter: Filter
  onFilter: (f: Filter) => void
}) {
  const items: { key: Filter; label: string; value: number | string }[] = [
    { key: 'all', label: 'Opportunities', value: props.pipelineCount + 3 },
    { key: 'deadline', label: 'Due ≤72h', value: props.deadlineCount },
    { key: 'blockers', label: 'Blockers', value: props.blockers },
    { key: 'reviews', label: 'Pending reviews', value: props.pendingReviews },
    { key: 'pipeline', label: 'Avg readiness %', value: props.avgReadiness },
  ]
  return (
    <div className="cards">
      {items.map((i) => (
        <button
          key={i.key}
          type="button"
          className="card"
          onClick={() => props.onFilter(i.key)}
          aria-pressed={props.filter === i.key}
        >
          <span>{i.label}</span>
          <strong>{i.value}</strong>
        </button>
      ))}
    </div>
  )
}