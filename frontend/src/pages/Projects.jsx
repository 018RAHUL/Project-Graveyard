
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowUpRight,
  FolderKanban,
  CalendarDays,
  Layers3
} from 'lucide-react'
import { api, unwrapList } from '../services/api'
import {
  Empty,
  ErrorState,
  Loading,
  PageHeader,
  SearchBox,
  Status
} from '../components/UI'

export default function Projects() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('all')

  const nav = useNavigate()

  const load = async () => {
    setLoading(true)
    setError('')

    try {
      setItems(unwrapList(await api.projects()))
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return items.filter((p) => {
      let projectStatus = String(p.status || 'planned')
        .trim()
        .toLowerCase()

      // Legacy status compatibility
      if (projectStatus === 'unfinished') projectStatus = 'paused'
      if (projectStatus === 'active') projectStatus = 'in_progress'

      const technologies = (p.technologies || p.stack || [])
        .map(t => typeof t === 'string' ? t : t.name || '')
        .join(' ')

      const searchableText = [
        p.name,
        p.description,
        technologies,
      ].join(' ').toLowerCase()

      const matchesSearch = searchableText.includes(normalizedQuery)
      const matchesStatus = status === 'all' || projectStatus === status

      return matchesSearch && matchesStatus
    })
  }, [items, query, status])

  return (
    <>
      <PageHeader
        eyebrow="THE ARCHIVE"
        title="My projects"
        description="All the ideas you started, paused, and might bring back."
        action="Add project"
        onAction={() => nav('/projects/new')}
      />

      <div className="toolbar">
        <SearchBox value={query} onChange={setQuery} placeholder="Search projects, descriptions, technologies..."/>

        <select
          className="select-control"
          value={status}
          onChange={e => setStatus(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="planned">Planned</option>
          <option value="in_progress">In Progress</option>
          <option value="paused">Paused</option>
          <option value="abandoned">Abandoned</option>
          <option value="on_hold">On Hold</option>
          <option value="completed">Completed</option>
        </select>

        <span className="result-count">
          {filtered.length} projects
        </span>
      </div>

      {loading ? (
        <Loading />
      ) : error ? (
        <ErrorState error={error} onRetry={load} />
      ) : filtered.length ? (
        <div className="project-grid">
          {filtered.map(p => {
            const technologies = (p.technologies || p.stack || [])
              .map(t => typeof t === 'string' ? t : t.name)
              .filter(Boolean)

            return (
              <article className="project-card" key={p._id}>
                <div className="project-card-glow" />

                <div className="project-card-top">
                  <div className="project-icon-wrap">
                    <span className="project-symbol">
                      {(p.name || 'P')[0].toUpperCase()}
                    </span>
                  </div>

                  <Status value={p.status} />
                </div>

                <div className="project-card-content">
                  <button
                    className="card-title"
                    onClick={() => nav(`/projects/${p._id}`)}
                  >
                    <span>{p.name}</span>
                    <ArrowUpRight size={17} />
                  </button>

                  <p className="project-description">
                    {p.description || 'No description added yet.'}
                  </p>
                </div>

                <div className="project-card-meta">
                  <div className="project-meta-label">
                    <Layers3 size={14} />
                    <span>TECH STACK</span>
                  </div>

                  <div className="tech-list">
                    {technologies.length ? (
                      <>
                        {technologies.slice(0, 4).map((t, i) => (
                          <span key={`${t}-${i}`}>{t}</span>
                        ))}
                        {technologies.length > 4 && (
                          <span className="tech-more">
                            +{technologies.length - 4}
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="tech-empty">No technologies added</span>
                    )}
                  </div>
                </div>

                <div className="project-card-foot">
                  <span className="project-updated">
                    <CalendarDays size={13} />
                    {p.updatedAt
                      ? new Date(p.updatedAt).toLocaleDateString()
                      : 'Recently added'}
                  </span>

                  <button
                    className="project-view-link"
                    onClick={() => nav(`/projects/${p._id}`)}
                  >
                    View project
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <Empty
          title={query ? 'No matching projects' : 'Your archive is empty'}
          text={
            query
              ? 'Try another search or status filter.'
              : 'Add your first project to start building your archive.'
          }
          action="Add a project"
          onAction={() => nav('/projects/new')}
        />
      )}
    </>
  )
}
