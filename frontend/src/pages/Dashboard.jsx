import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Archive,
  CheckCircle2,
  Clock3,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { api, unwrapList } from "../services/api";
import {
  Empty,
  ErrorState,
  Loading,
  PageHeader,
  Status,
} from "../components/UI";
const fmt = (d) =>
  d
    ? new Date(d).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Recently";
export default function Dashboard() {
  const [data, setData] = useState(null),
    [projects, setProjects] = useState([]),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      const [d, p] = await Promise.all([api.dashboard(), api.projects()]);
      setData(d);
      setProjects(unwrapList(p));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  if (loading) return <Loading />;
  if (error) return <ErrorState error={error} onRetry={load} />;
  const statuses = data?.byStatus || {};
  return (
    <>
      <PageHeader
        eyebrow="YOUR WORKSPACE"
        title="Good to see you again."
        description="A quiet place for unfinished ideas, and the next version of what they could become."
        action="New project"
        onAction={() => navigate("/projects/new")}
      />
      <section className="welcome-banner">
        <div>
          <div className="eyebrow">THE GRAVEYARD IS A STARTING POINT</div>
          <h2>
            Every unfinished project holds a little <em>potential.</em>
          </h2>
          <p>Preserve the context today. Find your next step tomorrow.</p>
          <Link to="/revival" className="text-link">
            Explore revival center <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="banner-orb">
          <Sparkles size={42} />
        </div>
      </section>
      <div className="stats-grid">
        <Stat
          icon={Archive}
          label="Total projects"
          value={data?.totalProjects ?? projects.length}
          note="Across your archive"
        />
        <Stat
          icon={Clock3}
          label="Paused"
          value={projects.filter(p => p.status === 'paused').length}
          note="Waiting for a return"
        />
        <Stat
          icon={CheckCircle2}
          label="Completed"
          value={projects.filter((p) => p.status === "completed").length}
          note="Finished projects"
        />
        <Stat
          icon={TrendingUp}
          label="Recently assessed"
          value={projects.filter(p => p.status === 'completed').length}
          note="AI revival assessments"
        />
      </div>
      <div className="section-heading">
        <div>
          <div className="eyebrow">YOUR ARCHIVE</div>
          <h2>Recently touched</h2>
        </div>
        <Link className="text-link" to="/projects">
          View all projects <ArrowUpRight size={15} />
        </Link>
      </div>
      {projects.length ? (
        <div className="project-grid">
          {projects.slice(0,4).map((p) => (
            <ProjectCard key={p._id || p.id} project={p} />
          ))}
        </div>
      ) : (
        <Empty
          title="Your archive is waiting"
          text="Save your first unfinished project and give it a place to live."
          action="Add a project"
          onAction={() => navigate("/projects/new")}
        />
      )}
      <div className="section-heading activity-heading">
        <div>
          <div className="eyebrow">RECENT SIGNALS</div>
          <h2>Activity</h2>
        </div>
        <Link className="text-link" to="/activity">
          Full timeline <ArrowUpRight size={15} />
        </Link>
      </div>
      <div className="activity-list">
        {(data?.recentActivity || []).length ? (
          (data.recentActivity || []).slice(0, 5).map((a, i) => (
            <div className="activity-item" key={a._id || i}>
              <span className="activity-dot">
                <Sparkles size={14} />
              </span>
              <div>
                <b>{a.message || a.type || "Workspace activity"}</b>
                <small>{fmt(a.createdAt)}</small>
              </div>
            </div>
          ))
        ) : (
          <p className="muted">
            Your recent project activity will appear here.
          </p>
        )}
      </div>
    </>
  );
}
function Stat({ icon: Icon, label, value, note }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <span className="stat-icon">
          <Icon size={17} />
        </span>
      </div>
      <strong>{value}</strong>
      <small>{note}</small>
    </article>
  );
}
function ProjectCard({ project: p }) {
  return (
    <Link to={`/projects/${p._id || p.id}`} className="project-card">
      <div className="project-card-top">
        <span className="project-symbol">
          {(p.name || "P").slice(0, 1).toUpperCase()}
        </span>
        <Status value={p.status} />
      </div>
      <h3>
        {p.name}
        <ArrowUpRight size={15} />
      </h3>
      <p>{p.description || "No description added yet."}</p>
      <div className="tech-list">
        {(p.technologies || p.stack || []).slice(0, 3).map((t) => (
          <span key={t}>{typeof t === "string" ? t : t.name}</span>
        ))}
      </div>
      <div className="project-card-foot">
        <span>Updated {fmt(p.updatedAt)}</span>
        <span>
          Open project <ArrowUpRight size={13} />
        </span>
      </div>
    </Link>
  );
}
