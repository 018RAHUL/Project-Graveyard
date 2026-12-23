import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Archive,
  GitBranch,
  Plus,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { api, unwrapList } from "../services/api";
import { ErrorState, Loading, Status } from "../components/UI";
export default function ProjectDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [project, setProject] = useState(null),
    [dna, setDna] = useState(null),
    [similar, setSimilar] = useState([]),
    [timeline, setTimeline] = useState([]),
    [revivals, setRevivals] = useState([]),
    [tab, setTab] = useState("overview"),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [p, d, t, r] = await Promise.all([
        api.project(id),
        api.dna(id).catch(() => null),
        api.timeline(id).catch(() => []),
        api.revivals(id).catch(() => []),
      ]);
      setProject(p.project || p);
      setDna(d?.dna || d);
      setTimeline(unwrapList(t));
      setRevivals(unwrapList(r));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, [id]);
  const assess = async () => {
    setBusy(true);
    setNotice("");
    try {
      const r = await api.assess(id);
      setRevivals((v) => [r.revival || r, ...v]);
      setTab("revival");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  };
  const archive = async () => {
    if (
      !confirm(
        "Archive this project? It will remain in your archive with archived status.",
      )
    )
      return;
    try {
      await api.archiveProject(id);
      nav("/projects");
    } catch (e) {
      setNotice(e.message);
    }
  };
  const loadSimilar = async () => {
    setBusy(true);
    try {
      setSimilar(unwrapList(await api.similarity(id)));
      setTab("connections");
    } catch (e) {
      setNotice(e.message);
    } finally {
      setBusy(false);
    }
  };
  const toggleTask = async (revival, task) => {
    try {
      await api.updateTask(revival._id, task._id, {
        completed: !task.completed,
      });
      const next = await api.revivals(id);
      setRevivals(unwrapList(next));
    } catch (e) {
      setNotice(e.message);
    }
  };
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={load} />;
  if (!project) return null;
  const p = project;
  const data = dna?.dna || dna || p.dna || {};
  const arr = (x) => (Array.isArray(x) ? x : []);
  return (
    <>
      <button className="back-link" onClick={() => nav("/projects")}>
        <ArrowLeft size={16} />
        All projects
      </button>
      <div className="detail-head">
        <div>
          <div className="eyebrow">PROJECT ARCHIVE</div>
          <h1>{p.name}</h1>
          <p>{p.description}</p>
          <div className="detail-meta">
            <Status value={p.status} />
            <span>
              Added{" "}
              {p.createdAt
                ? new Date(p.createdAt).toLocaleDateString()
                : "to your archive"}
            </span>
          </div>
        </div>
        <div className="detail-actions">
          <button
            className="btn btn-secondary"
            onClick={() => nav(`/projects/${id}/edit`)}
          >
            Edit project
          </button>
          <button className="btn btn-secondary" onClick={archive}>
            <Archive size={16} />
            Archive
          </button>
          {p.status !== 'completed' && (
            <button className="btn btn-primary" onClick={assess} disabled={busy}>
                <Sparkles size={16}/>
                {busy ? 'Working…' : 'Assess revival'}
            </button>
          )}
        </div>
      </div>
      {notice && <div className="alert alert-error">{notice}</div>}
      <div className="tabs">
        {[
          ["overview", "Overview"],
          ["dna", "Project DNA"],
          ["connections", "Connections"],
          ["revival", "Revival"],
          ["timeline", "Timeline"],
        ].map(([v, l]) => (
          <button
            className={tab === v ? "selected" : ""}
            key={v}
            onClick={() => {
              setTab(v);
              if (v === "connections" && !similar.length) loadSimilar();
            }}
          >
            {l}
          </button>
        ))}
      </div>
      {tab === "overview" && (
        <div className="detail-columns">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <div className="eyebrow">THE STORY</div>
                <h2>Project overview</h2>
              </div>
            </div>
            <p className="body-copy">
              {p.purpose ||
                p.description ||
                "Add a purpose statement to preserve why this project mattered."}
            </p>
            <div className="detail-block">
              <h3>Why it stopped</h3>
              <p>
                {p.abandonmentReason || "No abandonment reason recorded yet."}
              </p>
            </div>
            <div className="detail-block">
              <h3>What comes next</h3>
              <p>
                {p.potentialImprovements ||
                  "Capture potential improvements in your Project DNA."}
              </p>
            </div>
          </div>
          <div className="panel">
            <div className="eyebrow">TECH STACK</div>
            <h2>Tools & technologies</h2>
            <div className="tech-list large">
              {arr(data.technologies || p.technologies || []).map((t) => (
                <span key={t}>{typeof t === "string" ? t : t.name}</span>
              ))}
              {arr(data.languages).map((t) => (
                <span key={t}>{t}</span>
              ))}
              {arr(data.frameworks).map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="detail-block">
              <h3>Key features</h3>
              {arr(data.features || p.features).length ? (
                <ul className="clean-list">
                  {arr(data.features || p.features).map((f, i) => (
                    <li key={i}>{typeof f === "string" ? f : f.name}</li>
                  ))}
                </ul>
              ) : (
                <p>No features documented yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
      {tab === "dna" && (
        <div className="panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">TECHNICAL IDENTITY</div>
              <h2>Project DNA</h2>
            </div>
            <span className="status status-paused">
              {dna ? "Saved DNA" : "Project details"}
            </span>
          </div>
          {Object.entries(data)
            .filter(
              ([k, v]) =>
                ![
                  "_id",
                  "projectId",
                  "userId",
                  "createdAt",
                  "updatedAt",
                  "__v",
                ].includes(k) &&
                v !== undefined &&
                v !== null &&
                v !== "",
            )
            .map(([k, v]) => (
              <div className="dna-row" key={k}>
                <b>
                  {k
                    .replace(/([A-Z])/g, " $1")
                    .replace(/^./, (s) => s.toUpperCase())}
                </b>
                <span>
                  {Array.isArray(v)
                    ? v
                        .map((x) =>
                          typeof x === "string" ? x : JSON.stringify(x),
                        )
                        .join(", ")
                    : typeof v === "object"
                      ? JSON.stringify(v)
                      : String(v)}
                </span>
              </div>
            ))}
        </div>
      )}
      {tab === "connections" && (
        <div className="panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">CROSS-PROJECT DISCOVERY</div>
              <h2>Related projects</h2>
            </div>
            <button
              className="btn btn-secondary btn-small"
              onClick={loadSimilar}
            >
              <RefreshCw size={14} />
              Refresh
            </button>
          </div>
          {similar.length ? (
            similar.map((s, i) => (
              <div className="connection-row" key={s._id || i}>
                <div className="project-symbol">
                  {(s.project?.name || s.name || "P")[0]}
                </div>
                <div>
                  <b>{s.project?.name || s.name || "Related project"}</b>
                  <p>
                    {s.explanation ||
                      s.reason ||
                      "Potential overlap based on saved project DNA."}
                  </p>
                </div>
                <span className="match-score">
                  {s.score ? `${Math.round(s.score * 100)}%` : ""}
                </span>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <GitBranch size={26} />
              <h3>No connections surfaced yet</h3>
              <p>
                Similarity results need confirmed Project DNA and a configured
                vector search index.
              </p>
            </div>
          )}
        </div>
      )}
      {tab === "revival" && (
        <div className="revival-list">
          {revivals.length ? (
            revivals.map((r, i) => (
              <div className="panel" key={r._id || i}>
                <div className="revival-score">
                  <strong>{r.score ?? "—"}</strong>
                  <span>REVIVAL SCORE</span>
                </div>
                <div className="revival-content">
                  <h2>{r.recommendation || "Revival assessment"}</h2>
                  <p>
                    {(r.reasons || []).join(" ") ||
                      r.path ||
                      "Assessment details are available below."}
                  </p>
                  <h3>Roadmap</h3>
                  {(r.roadmap || []).map((task, j) => (
                    <div className="roadmap-task" key={task._id || j}>
                      <span>{j + 1}</span>
                      <div>
                        <b>{task.title}</b>
                        <p>{task.description}</p>
                      </div>
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={() => toggleTask(r, task)}
                      >
                        {task.completed ? "Mark pending" : "Mark complete"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <Sparkles size={26} />
              <h3>Ready for a second look?</h3>
              <p>
                Generate an explainable revival score and a practical roadmap
                for this project.
              </p>
              <button
                className="btn btn-primary"
                onClick={assess}
                disabled={busy}
              >
                Assess this project
              </button>
            </div>
          )}
        </div>
      )}
      {tab === "timeline" && (
        <div className="panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">PROJECT HISTORY</div>
              <h2>Timeline</h2>
            </div>
          </div>
          {timeline.length ? (
            timeline.map((t, i) => (
              <div className="activity-item" key={t._id || i}>
                <span className="activity-dot">
                  <Plus size={13} />
                </span>
                <div>
                  <b>{t.title || t.message || t.type}</b>
                  <small>
                    {t.description || ""} ·{" "}
                    {t.createdAt ? new Date(t.createdAt).toLocaleString() : ""}
                  </small>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <p>No timeline events recorded yet.</p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
