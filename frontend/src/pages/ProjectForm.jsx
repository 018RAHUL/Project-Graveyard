
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft, Save, Search, X, Sparkles, Layers3,
  GitBranch, RefreshCw, CheckCircle2, Lightbulb,
  AlertCircle
} from 'lucide-react'
import { api } from '../services/api'
import { Field } from '../components/UI'

const initial = {
  name: '',
  description: '',
  purpose: '',
  problem: '',
  technologies: '',
  languages: '',
  frameworks: '',
  features: '',
  architecture: '',
  dependencies: '',
  integrations: '',
  database: '',
  technicalChallenges: '',
  potentialImprovements: '',
  status: 'planned',
  abandonmentReason: ''
}

const readableStatus = status =>
  ({
    completed: 'Completed',
    in_progress: 'In Progress',
    paused: 'Paused',
    abandoned: 'Abandoned',
    planned: 'Planned',
    on_hold: 'On Hold'
  })[status] || status || 'Unknown'

const toPercent = score => {
  const value = Number(score)
  if (!Number.isFinite(value)) return 0
  return Math.round(Math.max(0, Math.min(100, value <= 1 ? value * 100 : value)))
}

const asList = value =>
  Array.isArray(value)
    ? value.filter(Boolean).map(item =>
        typeof item === 'string' ? item : item?.name || item?.label || ''
      ).filter(Boolean)
    : []

function MatchCard({ match, index }) {
  const project = match.project || {}
  const score = toPercent(match.similarityScore)
  const similar = asList(match.similarFeatures)
  const differences = asList(match.differences?.length
    ? match.differences
    : match.candidateOnlyFeatures)
  const reusable = asList(
    match.reusableComponents?.length
      ? match.reusableComponents
      : match.dna?.reusableComponents
  )

  return (
    <article className="match-result-card">
      <div className="match-card-top">
        <div className="match-project-icon">
          <Layers3 size={21} />
        </div>

        <div className="match-project-info">
          <div className="match-rank">MATCH #{index + 1}</div>
          <h3>{project.name || 'Untitled project'}</h3>
          <span className={`match-status status-${project.status || 'unknown'}`}>
            {readableStatus(project.status)}
          </span>
        </div>

        <div className="match-score">
          <strong>{score}%</strong>
          <span>Similarity</span>
        </div>
      </div>

      <div className="match-score-track">
        <div
          className="match-score-fill"
          style={{ width: `${score}%` }}
        />
      </div>

      {project.description && (
        <p className="match-description">{project.description}</p>
      )}

      <div className="match-explanation">
        <Sparkles size={16} />
        <div>
          <strong>Why this project matches</strong>
          <p>
            {match.explanation?.trim()
              ? match.explanation
              : 'AI explanation is unavailable for this match. Review the shared features and differences below.'}
          </p>
        </div>
      </div>

      <div className="match-detail-grid">
        <div className="match-detail">
          <div className="match-detail-heading">
            <CheckCircle2 size={15} />
            <span>Shared features</span>
          </div>
          {similar.length ? (
            <div className="match-tags">
              {similar.map((item, i) => <span key={i}>{item}</span>)}
            </div>
          ) : (
            <p className="match-muted">No shared features identified.</p>
          )}
        </div>

        <div className="match-detail">
          <div className="match-detail-heading">
            <GitBranch size={15} />
            <span>Key differences</span>
          </div>
          {differences.length ? (
            <div className="match-tags difference-tags">
              {differences.map((item, i) => <span key={i}>{item}</span>)}
            </div>
          ) : (
            <p className="match-muted">No major differences identified.</p>
          )}
        </div>
      </div>

      {reusable.length > 0 && (
        <div className="match-reusable">
          <div className="match-detail-heading">
            <Lightbulb size={15} />
            <span>Potential reusable components</span>
          </div>
          <div className="match-tags reusable-tags">
            {reusable.map((item, i) => <span key={i}>{item}</span>)}
          </div>
        </div>
      )}

      <div className="match-potential-row">
        <div>
          <RefreshCw size={15} />
          <span>Continuation</span>
          <strong>{match.continuationPotential ? 'Potential' : 'Not indicated'}</strong>
        </div>
        <div>
          <Sparkles size={15} />
          <span>Revival</span>
          <strong>{match.revivalPotential ? 'Potential' : 'Not indicated'}</strong>
        </div>
      </div>

      <p className="match-disclaimer">
        Similarity is not a guarantee of code compatibility. Review components
        before reusing them.
      </p>
    </article>
  )
}

export default function ProjectForm() {
  const [form, setForm] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')
  const [results, setResults] = useState(null)
  const nav = useNavigate()

  const set = (key, value) =>
    setForm(s => ({ ...s, [key]: value }))

  const buildDna = () => ({
    purpose: form.purpose,
    problem: form.problem,
    technologies: form.technologies.split(',').map(x => x.trim()).filter(Boolean),
    languages: form.languages.split(',').map(x => x.trim()).filter(Boolean),
    frameworks: form.frameworks.split(',').map(x => x.trim()).filter(Boolean),
    features: form.features.split('\n').map(x => x.trim()).filter(Boolean),
    architecture: form.architecture,
    dependencies: form.dependencies.split('\n').map(x => x.trim()).filter(Boolean),
    integrations: form.integrations.split(',').map(x => x.trim()).filter(Boolean),
    database: form.database,
    challenges: form.technicalChallenges.split('\n').map(x => x.trim()).filter(Boolean),
    improvements: form.potentialImprovements.split('\n').map(x => x.trim()).filter(Boolean)
  })

  const findReusable = async () => {
    setSearching(true)
    setError('')
    setResults(null)

    try {
      const dna = buildDna()
      const result = await api.similarityPreview(dna)
      setResults(result || { matches: [], message: 'No matching projects found.' })
    } catch (err) {
      setError(err.message || 'Could not search for similar projects.')
    } finally {
      setSearching(false)
    }
  }

  const submit = async e => {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      const project = await api.createProject({
        name: form.name,
        description: form.description,
        source: 'manual',
        status: form.status,
        abandonmentReason: form.abandonmentReason,
        dna: buildDna()
      })

      nav(`/projects/${project._id || project.id}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const matches = Array.isArray(results?.matches)
    ? [...results.matches].sort(
        (a, b) => toPercent(b.similarityScore) - toPercent(a.similarityScore)
      )
    : []

  return (
    <>
      <button className="back-link" onClick={() => nav('/projects')}>
        <ArrowLeft size={16} />
        Back to projects
      </button>

      <div className="form-page-head">
        <div className="eyebrow">NEW ARCHIVE ENTRY</div>
        <h1>Give this project a place to land.</h1>
        <p>Capture what you remember. You can refine the details any time.</p>
      </div>

      <form className="editor-form" onSubmit={submit}>
        <section className="form-section">
          <div className="form-section-title">
            <span>01</span>
            <div>
              <h2>Project basics</h2>
              <p>The name, purpose, and current state.</p>
            </div>
          </div>

          <div className="form-grid">
            <Field label="Project name" value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="e.g. Weekend prototype" required />

            <label className="field">
              <span>Current status</span>
              <select value={form.status}
                onChange={e => set('status', e.target.value)}>
                <option value="completed">Completed</option>
                <option value="in_progress">In Progress</option>
                <option value="paused">Paused</option>
                <option value="abandoned">Abandoned</option>
                <option value="planned">Planned</option>
                <option value="on_hold">On Hold</option>
              </select>
            </label>

            <div className="field full">
              <span>Short description</span>
              <textarea value={form.description}
                onChange={e => set('description', e.target.value)}
                rows="3" required placeholder="What were you hoping to build?" />
            </div>

            <div className="field full">
              <span>Project purpose</span>
              <textarea value={form.purpose}
                onChange={e => set('purpose', e.target.value)}
                rows="2" placeholder="The problem this project set out to solve" />
            </div>

            <div className="field full">
              <span>Why was it paused? <small>Optional</small></span>
              <textarea value={form.abandonmentReason}
                onChange={e => set('abandonmentReason', e.target.value)}
                rows="2" placeholder="Time, blockers, changing priorities..." />
            </div>
          </div>
        </section>

        <section className="form-section">
          <div className="form-section-title">
            <span>02</span>
            <div>
              <h2>Technical identity</h2>
              <p>Fill in the Project DNA manually. It will be saved automatically.</p>
            </div>
          </div>

          <div className="form-grid">
            <Field label="Technologies" hint="Comma separated"
              value={form.technologies} onChange={e => set('technologies', e.target.value)}
              placeholder="React, Node.js, MongoDB" />
            <Field label="Programming languages" hint="Comma separated"
              value={form.languages} onChange={e => set('languages', e.target.value)}
              placeholder="JavaScript, Python" />
            <Field label="Frameworks" hint="Comma separated"
              value={form.frameworks} onChange={e => set('frameworks', e.target.value)}
              placeholder="Express, Vite" />
            <Field label="Integrations" hint="Comma separated"
              value={form.integrations} onChange={e => set('integrations', e.target.value)}
              placeholder="GitHub, Stripe" />

            <div className="field full">
              <span>Main features <small>One per line</small></span>
              <textarea rows="4" value={form.features}
                onChange={e => set('features', e.target.value)}
                placeholder={'Authentication\nDashboard\nExport reports'} />
            </div>

            <div className="field full">
              <span>Architecture</span>
              <textarea rows="3" value={form.architecture}
                onChange={e => set('architecture', e.target.value)}
                placeholder="How the main parts fit together" />
            </div>

            <div className="field full">
              <span>Dependencies <small>One per line</small></span>
              <textarea rows="3" value={form.dependencies}
                onChange={e => set('dependencies', e.target.value)}
                placeholder="Important packages and services" />
            </div>

            <div className="field full">
              <span>Database structure</span>
              <textarea rows="3" value={form.database}
                onChange={e => set('database', e.target.value)}
                placeholder="Collections, tables, or key entities" />
            </div>

            <div className="field full">
              <span>Problem and technical challenges</span>
              <textarea rows="3" value={form.problem}
                onChange={e => set('problem', e.target.value)}
                placeholder="Known blockers, technical debt, open questions" />
            </div>

            <div className="field full">
              <span>Potential improvements</span>
              <textarea rows="3" value={form.potentialImprovements}
                onChange={e => set('potentialImprovements', e.target.value)}
                placeholder="What would you improve next?" />
            </div>
          </div>
        </section>

        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-actions">
          <button type="button" className="btn btn-secondary"
            onClick={() => nav('/projects')}>
            Cancel
          </button>

          <button type="button" className="btn btn-secondary"
            disabled={searching || busy} onClick={findReusable}>
            <Search size={16} />
            {searching ? 'Searching...' : 'Find Reusable Project'}
          </button>

          <button className="btn btn-primary" disabled={busy || searching}>
            <Save size={16} />
            {busy ? 'Saving...' : 'Save project'}
          </button>
        </div>
      </form>

      {results && (
        <div className="match-modal-backdrop" onClick={() => setResults(null)}>
          <div
            className="match-modal"
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="match-modal-title"
          >
            <div className="match-modal-header">
              <div>
                <div className="eyebrow">PROJECT INTELLIGENCE</div>
                <h2 id="match-modal-title">Reusable project matches</h2>
                <p>Discover what you can learn from your existing projects.</p>
              </div>

              <button
                type="button"
                className="match-close-btn"
                onClick={() => setResults(null)}
                aria-label="Close results"
              >
                <X size={19} />
              </button>
            </div>

            <div className="match-modal-content">
              {matches.length > 0 ? (
                <>
                  <div className="match-summary">
                    <div className="match-summary-icon">
                      <Sparkles size={19} />
                    </div>
                    <div>
                      <strong>{matches.length} potential match{matches.length === 1 ? '' : 'es'} found</strong>
                      <p>Ranked by Project DNA similarity.</p>
                    </div>
                  </div>

                  <div className="match-results-list">
                    {matches.slice(0, 5).map((match, index) => (
                      <MatchCard
                        key={match.project?._id || match.project?.id || index}
                        match={match}
                        index={index}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <div className="match-empty-state">
                  <div className="match-empty-icon">
                    <Search size={27} />
                  </div>
                  <h3>No matching projects found</h3>
                  <p>{results.message || 'There are no similar projects to compare yet.'}</p>
                  <span>
                    Add more details like technologies, features and project purpose
                    to improve matching.
                  </span>
                </div>
              )}
            </div>

            <div className="match-modal-footer">
              <div className="match-footer-note">
                <AlertCircle size={15} />
                <span>Matches are suggestions, not verified code reuse.</span>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setResults(null)}
              >
                Close results
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
