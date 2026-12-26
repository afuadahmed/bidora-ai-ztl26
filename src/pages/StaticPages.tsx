import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'

export function DemoUserPage() {
  const { setRole } = useStore()
  return (
    <div style={{ padding: '2rem' }}>
      <h2>Demo user walkthrough</h2>
      <button type="button" className="btn" onClick={() => setRole('manager')}>
        Start as manager
      </button>
      <ol>
        <li>
          <Link to="/app/intake?sample=1">Import / analyze sample</Link>
        </li>
        <li>
          <Link to="/app/compliance">Compliance matrix</Link>
        </li>
        <li>
          <Link to="/app/writer">Draft</Link>
        </li>
        <li>
          <Link to="/app/export">Export</Link>
        </li>
      </ol>
    </div>
  )
}

export function DemoAdminPage() {
  const { setRole } = useStore()
  return (
    <div style={{ padding: '2rem' }}>
      <h2>Demo admin</h2>
      <button type="button" className="btn" onClick={() => setRole('admin', 'u-adm')}>
        Switch to admin
      </button>
      <p>
        <Link to="/admin">Admin controls</Link> · <Link to="/audit">Audit</Link>
      </p>
    </div>
  )
}

export function SecurityPage() {
  return (
    <Doc title="Security">
      <table className="table">
        <thead>
          <tr>
            <th>Threat</th>
            <th>Control</th>
            <th>Residual</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Stored XSS</td>
            <td>Escaped rendering, no dangerouslySetInnerHTML</td>
            <td>Low — local demo only</td>
          </tr>
          <tr>
            <td>CSV injection</td>
            <td>Formula escaping in audit export</td>
            <td>Low</td>
          </tr>
          <tr>
            <td>Prompt injection in uploads</td>
            <td>Documents treated as untrusted; no tool execution</td>
            <td>Medium ambiguity</td>
          </tr>
          <tr>
            <td>Tenant bleed</td>
            <td>Production would need server auth + row-level security (planned)</td>
            <td>High without backend</td>
          </tr>
        </tbody>
      </table>
      <p>Role matrix enforced in UI for assign, budget, settings, approvals (simulated).</p>
    </Doc>
  )
}

export function DataPage() {
  return (
    <Doc title="Data model">
      <pre>{`Organization → opportunities → requirements ↔ evidence
         ↘ sections / budgets / tasks → audit events`}</pre>
      <p>Storage: localStorage key per browser session (bidora-ai-state-v1:&lt;session&gt;). Hosting: Cloudflare Pages (edge). Retention: until user clears site data.</p>
      <p>Synthetic seeds labelled; opt-in for pasted imports stored in importedTexts.</p>
    </Doc>
  )
}

export function ArchitecturePage() {
  return (
    <Doc title="Architecture">
      <pre>{`[React SPA] → [domain services] → [localStorage]
        ↘ [nlp: segment | classify | tfidf | writer | reviewer]
        ↘ [validation gates: readiness, budget, roles]
Planned: API, queues, regional DBs (not implemented)`}</pre>
    </Doc>
  )
}

export function DocumentationPage() {
  return (
    <Doc title="Documentation">
      <h3>Quick start</h3>
      <p>npm install && npm run dev — no keys. npm run test for domain assertions.</p>
      <h3>Limitations</h3>
      <ul>
        <li>Local NLP only — not LLM inference</li>
        <li>No legal interpretation; ambiguous modals flagged</li>
        <li>Logs are mutable in browser</li>
      </ul>
      <h3>Test report</h3>
      <p>
        See <Link to="/audit">/audit</Link> Run AI Evaluation for observed pass/fail table.
      </p>
    </Doc>
  )
}

export function PresentationPage() {
  const slides = ['Problem', 'Workflow', 'AI pipeline', 'Safeguards', 'Demo path', 'Business']
  const [i, setI] = useState(0)
  return (
    <Doc title="Presentation">
      <button type="button" className="btn secondary" onClick={() => setI(Math.max(0, i - 1))}>
        Prev
      </button>{' '}
      <button type="button" className="btn secondary" onClick={() => setI(Math.min(slides.length - 1, i + 1))}>
        Next
      </button>
      <h3>
        Slide {i + 1}: {slides[i]}
      </h3>
    </Doc>
  )
}

export function PitchdeckPage() {
  const tiers = [
    { y: 1, s: 100, t: 10, e: 0, rev: 100 * 1200 + 10 * 6000 },
    { y: 2, s: 1000, t: 100, e: 4, rev: 1000 * 1200 + 100 * 6000 + 4 * 25000 },
    { y: 5, s: 50000, t: 5000, e: 400, rev: 100_000_000 },
  ]
  return (
    <Doc title="Pitch deck (projections)">
      <p>All figures labelled Projection — no traction claimed.</p>
      <table className="table">
        <thead>
          <tr>
            <th>Year</th>
            <th>Sample</th>
            <th>Team</th>
            <th>Enterprise</th>
            <th>Projection ARR</th>
          </tr>
        </thead>
        <tbody>
          {tiers.map((r) => (
            <tr key={r.y}>
              <td>Y{r.y}</td>
              <td>{r.s}</td>
              <td>{r.t}</td>
              <td>{r.e}</td>
              <td>${r.rev.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Doc>
  )
}

export function LaunchPage() {
  return (
    <Doc title="Launch">
      <h3>English post (copy)</h3>
      <pre>{`Turn a tender into a checklist, evidence-backed draft, and reviewable submission. Try Bidora AI free — compliance matrix + local NLP drafting for Dhaka IT consultancies and NGOs.`}</pre>
      <h3>Bangla post (copy)</h3>
      <pre>{`টেন্ডারকে চেকলিস্ট, প্রমাণসহ খসড়া ও যাচাইযোগ্য জমায় পরিণত করুন। Bidora AI বিনামূল্যে ব্যবহার করে দেখুন।`}</pre>
      <p>CTA: /demo-user — First 100 org targets (projection): 35+25+20+20 deduped cohorts.</p>
    </Doc>
  )
}

export function PromptPage() {
  return (
    <Doc title="Prompt">
      <p>
        Full master prompt: <Link to="/MASTER_PROMPT.md">MASTER_PROMPT.md</Link> (static)
      </p>
      <p>Executed via Cursor agent in workspace ZTL-Final — local NLP engine, Cloudflare deploy.</p>
    </Doc>
  )
}

export function BuildPage() {
  return (
    <Doc title="Build provenance">
      <ul>
        <li>Stack: Vite + React 19 + TypeScript</li>
        <li>Engine: in-browser TF-IDF + rule classifier (not LLM)</li>
        <li>CI/tests: npm run test</li>
        <li>
          Public repo:{' '}
          <a href="https://github.com/afuadahmed/bidora-ai-ztl26">github.com/afuadahmed/bidora-ai-ztl26</a>
        </li>
      </ul>
      <p>Not a Cursor share link — open repository on GitHub after publish.</p>
    </Doc>
  )
}

function Doc({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2>{title}</h2>
      {children}
    </div>
  )
}