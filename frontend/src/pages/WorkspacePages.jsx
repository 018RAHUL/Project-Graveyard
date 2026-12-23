import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Github,
  GitBranch,
  Sparkles,
  Activity as ActivityIcon,
  Settings as SettingsIcon,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { api, unwrapList } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { Empty, ErrorState, Loading, PageHeader } from "../components/UI";
export function GitHubImport() {
  const { github } = useAuth();
  const [repos, setRepos] = useState([]),
    [profile, setProfile] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [draft, setDraft] = useState(null);
  const nav = useNavigate();
  const connect = async () => {
    const { error: e } = await github();
    if (e) setError(e.message);
  };
  const load = async () => {
    setBusy(true);
    setError("");
    try {
      const [p, r, projectsResponse] = await Promise.all([
        api.githubProfile(),
        api.githubRepositories(),
        api.projects(),
      ]);

      const existingProjects = unwrapList(projectsResponse);

      const importedUrls = new Set(
        existingProjects
          .filter(project => project.source === "github" && project.repositoryUrl)
          .map(project => project.repositoryUrl.replace(/\/+$/, "").toLowerCase())
      );

      const availableRepos = unwrapList(r).filter(repo => {
        const url = (repo.html_url || "").replace(/\/+$/, "").toLowerCase();
        return !importedUrls.has(url);
      });

      setProfile(p);
      setRepos(availableRepos);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const makeDraft = async (repo) => {
    setBusy(true);
    setError("");
    try {
      const [owner, name] = (
        repo.full_name || `${repo.owner?.login}/${repo.name}`
      ).split("/");
      const { data } = await import("../lib/supabase").then((m) =>
        m.supabase.auth.getSession(),
      );
      const result = await api.draftDna({
        owner,
        repo: name,
        githubToken: data.session.provider_token,
      });
      setDraft({ repo, dna: result.dna || result });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  
    const importProject = async () => {
        if (!draft) return;

        setBusy(true);
        setError('');

        try {
            const project = await api.createProject({
            name: draft.repo.name,
            description: draft.repo.description || 'Imported from GitHub',
            source: 'github',
            repositoryUrl: draft.repo.html_url || '',
            status: 'planned',
            dna: draft.dna,
            });

            nav(`/projects/${project._id || project.id}`);
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    };

  return (
    <>
      <PageHeader
        eyebrow="REPOSITORY IMPORT"
        title="Bring a project back."
        description="Connect GitHub, choose a repository, and let AI prepare a Project DNA draft for your review."
      />
      <div className="panel github-panel">
        <div className="github-icon">
          <Github size={27} />
        </div>
        <div className="github-copy">
          <h2>
            {profile ? "GitHub connected" : "Connect your GitHub account"}
          </h2>
          <p>
            {profile
              ? `Signed in as ${profile.login || profile.name || "GitHub user"}. Choose a repository below.`
              : "GitHub profile connection is required during onboarding. Repository import remains optional."}
          </p>
        </div>
        <button
          className="btn btn-secondary"
          onClick={profile ? load : connect}
          disabled={busy}
        >
          {profile ? (
            <>
              <RefreshCw size={15} />
              Refresh
            </>
          ) : (
            <>
              <Github size={16} />
              Connect GitHub
            </>
          )}
        </button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {busy && <Loading label="Fetching authorized repositories…" />}
      {profile && (
        <>
          <div className="section-heading">
            <div>
              <div className="eyebrow">YOUR REPOSITORIES</div>
              <h2>Select a repository</h2>
            </div>
            <span className="result-count">{repos.length} available</span>
          </div>
          <div className="repo-list">
            {repos.map((repo) => (
              <div className="repo-row" key={repo.id}>
                <div className="repo-icon">
                  <Github size={19} />
                </div>
                <div className="repo-main">
                  <b>{repo.full_name || repo.name}</b>
                  <p>{repo.description || "No repository description"}</p>
                  <div className="repo-meta">
                    <span>{repo.language || "Unknown language"}</span>
                    <span>{repo.private ? "Private" : "Public"}</span>
                    <span>
                      Updated{" "}
                      {repo.updated_at
                        ? new Date(repo.updated_at).toLocaleDateString()
                        : "recently"}
                    </span>
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-small"
                  onClick={() => makeDraft(repo)}
                  disabled={busy}
                >
                  Generate DNA draft
                </button>
              </div>
            ))}
          </div>
        </>
      )}
      {draft && (
        <div className="panel draft-panel">
          <div className="panel-heading">
            <div>
              <div className="eyebrow">
                AI-GENERATED DRAFT · REVIEW REQUIRED
              </div>
              <h2>{draft.repo.full_name || draft.repo.name}</h2>
              <p>
                Verify this information before saving. Inferred or unavailable
                details should be edited.
              </p>
            </div>
            <Sparkles size={22} />
          </div>
          <pre className="json-preview">
            {JSON.stringify(draft.dna, null, 2)}
          </pre>
          <div className="form-actions">
            <button
              className="btn btn-secondary"
              onClick={() => setDraft(null)}
            >
              Discard draft
            </button>
            <button
              className="btn btn-primary"
              onClick={importProject}
              disabled={busy}
            >
              <CheckCircle2 size={16} />
              Confirm & save project
            </button>
          </div>
        </div>
      )}
    </>
  );
}
export function Connections() {
  const [projects, setProjects] = useState([]),
    [chosen, setChosen] = useState(""),
    [matches, setMatches] = useState([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .projects()
      .then((v) => setProjects(unwrapList(v).filter((project) => project.status !== "completed")))
      .catch((e) => setError(e.message));
  }, []);
  const search = async () => {
    if (!chosen) return;
    setBusy(true);
    setError("");
    try {
      setMatches(unwrapList(await api.similarity(chosen)));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageHeader
        eyebrow="UNDERSTAND THE ARCHIVE"
        title="Project connections"
        description="Find shared technologies, overlapping ideas, and components that might be useful again."
      />
      <div className="panel connection-search">
        <div className="field">
          <span>Choose a project</span>
          <select value={chosen} onChange={(e) => setChosen(e.target.value)}>
            <option value="">Select from your archive</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <button
          className="btn btn-primary"
          disabled={!chosen || busy}
          onClick={search}
        >
          <GitBranch size={16} />
          Find connections
        </button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {busy ? (
        <Loading label="Comparing project DNA…" />
      ) : matches.length ? (
        <div className="panel">
          {matches.map((m, i) => (
            <div className="connection-row" key={m._id || i}>
              <div className="project-symbol">
                {(m.project?.name || m.name || "P")[0]}
              </div>
              <div>
                <b>{m.project?.name || m.name || "Related project"}</b>
                <p>
                  {m.explanation ||
                    m.reason ||
                    "Potential similarity based on technical identity."}
                </p>
              </div>
              <span className="match-score">
                {`${Math.round(
                  Number(m.similarityScore) <= 1
                    ? Number(m.similarityScore) * 100
                    : Number(m.similarityScore)
                )}%`}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <Empty
          title="Discover what connects"
          text="Choose a saved project to search for related work. Results depend on confirmed Project DNA and your Atlas Vector Search index."
        />
      )}
    </>
  );
}
export function Revival() {
  const [projects, setProjects] = useState([]),
    [selected, setSelected] = useState(""),
    [results, setResults] = useState([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .projects()
      .then((v) => setProjects(unwrapList(v)))
      .catch((e) => setError(e.message));
  }, []);
  const assess = async () => {
    setBusy(true);
    setError("");
    try {
      const r = await api.assess(selected);
      setResults((v) => [r, ...v]);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageHeader
        eyebrow="REVIVE WITH INTENTION"
        title="Revival center"
        description="Understand what it would take to restart, continue, repurpose, or archive a project."
      />
      <div className="panel connection-search">
        <div className="field">
          <span>Project to assess</span>
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">Choose a project</option>
            {projects.map((p) => (
              <option key={p._id} value={p._id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <button
          className="btn btn-primary"
          disabled={!selected || busy}
          onClick={assess}
        >
          <Sparkles size={16} />
          {busy ? "Assessing…" : "Generate revival assessment"}
        </button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      {busy && <Loading label="Gemini is evaluating project readiness…" />}
      {results.map((r, i) => (
        <div className="panel revival-result" key={r._id || i}>
          <div className="revival-score">
            <strong>{r.score ?? "—"}</strong>
            <span>REVIVAL SCORE</span>
          </div>
          <div className="revival-content">
            <div className="eyebrow">AI-ASSISTED ASSESSMENT</div>
            <h2>{r.recommendation || r.path || "Assessment complete"}</h2>
            <p>{(r.reasons || []).join(" ")}</p>
            <h3>Roadmap</h3>
            {(r.roadmap || []).map((t, j) => (
              <div className="roadmap-task" key={t._id || j}>
                <span>{j + 1}</span>
                <div>
                  <b>{t.title}</b>
                  <p>{t.description}</p>
                </div>
                <span
                  className={`status ${t.completed ? "status-completed" : "status-pending"}`}
                >
                  <i />
                  {t.completed ? "Completed" : "Pending"}
                </span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
export function Activity() {
  const [data, setData] = useState(null),
    [error, setError] = useState("");
  useEffect(() => {
    api
      .dashboard()
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);
  if (error) return <ErrorState error={error} />;
  if (!data) return <Loading />;
  return (
    <>
      <PageHeader
        eyebrow="WORKSPACE HISTORY"
        title="Activity timeline"
        description="A running record of the projects you create, update, and bring back."
      />
      <div className="panel">
        <div className="activity-list full-activity">
          {(data.recentActivity || []).length ? (
            (data.recentActivity || []).map((a, i) => (
              <div className="activity-item" key={a._id || i}>
                <span className="activity-dot">
                  <ActivityIcon size={14} />
                </span>
                <div>
                  <b>{a.message || a.type}</b>
                  <small>
                    {a.createdAt
                      ? new Date(a.createdAt).toLocaleString()
                      : "Recently"}
                  </small>
                </div>
              </div>
            ))
          ) : (
            <Empty
              title="No activity yet"
              text="Your workspace activity will appear here as you work on projects."
            />
          )}
        </div>
      </div>
    </>
  );
}
export function Settings() {
  const { session, signOut } = useAuth();
  const [name, setName] = useState(
      session?.user?.user_metadata?.full_name || "",
    ),
    [githubStatus, setGithubStatus] = useState(null),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    api
      .githubConnection()
      .then(setGithubStatus)
      .catch(() => {});
  }, []);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.updateProfile({ fullName: name });
      setNotice("Profile updated successfully.");
    } catch (err) {
      setNotice(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <PageHeader
        eyebrow="PREFERENCES"
        title="Settings"
        description="Manage your profile and connected services."
      />
      <div className="settings-grid">
        <form className="panel settings-panel" onSubmit={save}>
          <div className="eyebrow">PROFILE</div>
          <h2>Personal details</h2>
          <label className="field">
            <span>Full name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
            />
          </label>
          <label className="field">
            <span>Email address</span>
            <input value={session?.user?.email || ""} disabled />
          </label>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Saving…" : "Save changes"}
          </button>
          {notice && <p className="muted">{notice}</p>}
        </form>
        <div className="panel settings-panel">
          <div className="eyebrow">CONNECTED SERVICES</div>
          <h2>Integrations</h2>
          <div className="integration-row">
            <Github size={22} />
            <div>
              <b>GitHub</b>
              <p>
                {githubStatus?.githubConnected
                  ? "Connected"
                  : "Connect your profile to import repositories."}
              </p>
            </div>
            <span
              className={`connection-indicator ${githubStatus?.githubConnected ? "connected" : ""}`}
            >
              {githubStatus?.githubConnected ? "Connected" : "Not connected"}
            </span>
          </div>
          <div className="integration-row">
            <SettingsIcon size={22} />
            <div>
              <b>Supabase Auth</b>
              <p>Authentication provider for this workspace.</p>
            </div>
            <span className="connection-indicator connected">Active</span>
          </div>
          <button className="btn btn-secondary signout-btn" onClick={signOut}>
            Sign out
          </button>
        </div>
      </div>
    </>
  );
}
