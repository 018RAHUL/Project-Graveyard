
import {
  LoaderCircle,
  Search,
  Plus,
  ArrowUpRight,
  FolderOpen,
  AlertCircle
} from 'lucide-react'

export function Loading({ label = 'Loading your workspace…' }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <LoaderCircle className="spin" size={22} />
      <span>{label}</span>
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="empty-state" role="alert">
      <AlertCircle size={25} />
      <h3>Something went wrong</h3>
      <p>{error || 'An unexpected error occurred.'}</p>

      {onRetry && (
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onRetry}
        >
          Try again
        </button>
      )}
    </div>
  )
}

export function Empty({
  title = 'Nothing here yet',
  text = 'Your workspace will start taking shape here.',
  action,
  onAction
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <FolderOpen size={24} />
      </div>

      <h3>{title}</h3>
      <p>{text}</p>

      {action && (
        <button
          type="button"
          className="btn btn-primary"
          onClick={onAction}
        >
          <Plus size={16} />
          {action}
        </button>
      )}
    </div>
  )
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  onAction
}) {
  return (
    <div className="page-header">
      <div>
        {eyebrow && <div className="eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>

      {action && (
        <button
          type="button"
          className="btn btn-primary"
          onClick={onAction}
        >
          <Plus size={17} />
          {action}
          <ArrowUpRight size={15} />
        </button>
      )}
    </div>
  )
}

export function SearchBox({
  value,
  onChange,
  placeholder = 'Search projects…'
}) {
  return (
    <label className="search-box">
      <Search size={17} />
      <input
        type="search"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </label>
  )
}

export function Status({ value }) {
  const raw = String(value || 'planned').toLowerCase()

  const aliases = {
    unfinished: 'paused',
    active: 'in_progress',
    archived: 'on_hold'
  }

  const status = aliases[raw] || raw

  const labels = {
    planned: 'Planned',
    in_progress: 'In Progress',
    paused: 'Paused',
    abandoned: 'Abandoned',
    on_hold: 'On Hold',
    completed: 'Completed'
  }

  const label = labels[status] ||
    status.replaceAll('_', ' ').replace(/\b\w/g, char => char.toUpperCase())

  return (
    <span className={`status status-${status}`}>
      <i />
      {label}
    </span>
  )
}

export function Field({ label, hint, ...props }) {
  const { multiline, ...fieldProps } = props

  return (
    <label className="field">
      <span>
        {label}
        {hint && <small>{hint}</small>}
      </span>

      {multiline ? (
        <textarea {...fieldProps} />
      ) : (
        <input {...fieldProps} />
      )}
    </label>
  )
}
