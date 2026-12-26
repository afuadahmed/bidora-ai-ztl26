import { Link } from 'react-router-dom'

export function Landing() {
  return (
    <div style={{ maxWidth: 960, margin: '0 auto', padding: '2rem 1rem' }}>
      <header style={{ background: 'var(--navy)', color: '#fff', padding: '2rem', borderRadius: 12 }}>
        <h1 style={{ marginTop: 0 }}>Bidora AI</h1>
        <p>From opportunity to submission — compliance matrix, local NLP drafting, readiness, and export. No login required.</p>
        <HeroActions />
      </header>
      <section style={{ marginTop: '2rem', display: 'grid', gap: '1rem' }}>
        <div>
          <h2>Try now</h2>
          <Link className="btn" to="/app/intake?sample=1">
            Analyze a sample
          </Link>{' '}
          <Link className="btn secondary" to="/app/compliance?opp=RFP-001">
            Open compliance matrix
          </Link>
        </div>
        <p>
          <Link to="/demo-user">One-click demo user</Link> · <Link to="/features">Feature contracts</Link> ·{' '}
          <Link to="/launch">Launch message</Link>
        </p>
        <p>
          Pricing (projection): Sample free · Team $1,200/yr · Business $6,000/yr · Enterprise $25,000/yr
        </p>
      </section>
    </div>
  )
}

function HeroActions() {
  return (
    <div style={{ marginTop: '1rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
      <Link className="btn" to="/app/intake?sample=1" style={{ textDecoration: 'none' }}>
        Analyze a sample
      </Link>
      <Link className="btn secondary" to="/app/compliance" style={{ textDecoration: 'none', background: '#fff', color: 'var(--navy)' }}>
        Compliance matrix
      </Link>
    </div>
  )
}