import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { api } from "../services/api";
import { ErrorState, Loading } from "../components/UI";
export default function EditProject() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api.project(id), api.dna(id).catch(() => null)])
      .then(([p, d]) => {
        const project = p.project || p;
        const dna = d?.dna || d || {};
        setForm({
          name: project.name || "",
          description: project.description || "",
          status:(
            ['planned','in_progress','paused','abandoned','on_hold','completed'].includes(project.status)
                ? project.status
                : ({ unfinished:'paused', active:'in_progress' }[project.status] || 'planned')
          ),
          abandonmentReason: project.abandonmentReason || "",
          purpose: dna.purpose || "",
          problem: dna.problem || "",
          technologies: (dna.technologies || []).join(", "),
          languages: (dna.languages || []).join(", "),
          frameworks: (dna.frameworks || []).join(", "),
          features: (dna.features || []).join("\n"),
          architecture: dna.architecture || "",
          dependencies: (dna.dependencies || []).join("\n"),
          integrations: (dna.integrations || []).join(", "),
          database: dna.database || "",
          challenges: (dna.challenges || []).join("\n"),
          improvements: (dna.improvements || []).join("\n"),
        });
      })
      .catch((e) => setError(e.message));
  }, [id]);
  const set = (k, v) => setForm((s) => ({ ...s, [k]: v }));
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api.updateProject(id, {
        name: form.name,
        description: form.description,
        status: form.status,
        abandonmentReason: form.abandonmentReason,
      });
      await api.saveDna(id, {
        purpose: form.purpose,
        problem: form.problem,
        technologies: form.technologies
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        languages: form.languages
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        frameworks: form.frameworks
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        features: form.features
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        architecture: form.architecture,
        dependencies: form.dependencies
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        integrations: form.integrations
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
        database: form.database,
        challenges: form.challenges
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
        improvements: form.improvements
          .split("\n")
          .map((x) => x.trim())
          .filter(Boolean),
      });
      nav(`/projects/${id}`);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  if (error && !form) return <ErrorState error={error} />;
  if (!form) return <Loading />;
  return (
    <>
      <button className="back-link" onClick={() => nav(`/projects/${id}`)}>
        <ArrowLeft size={16} />
        Back to project
      </button>
      <div className="form-page-head">
        <div className="eyebrow">EDIT ARCHIVE ENTRY</div>
        <h1>Update your project.</h1>
        <p>Keep its story and technical identity current.</p>
      </div>
      <form className="editor-form" onSubmit={save}>
        <section className="form-section">
          <h2>Project basics</h2>
          <div className="form-grid">
            <Field
              label="Project name"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              required
            />
            <label className="field">
              <span>Status</span>
              <select
                value={form.status}
                onChange={(e) => set("status", e.target.value)}
              >
                <option value="planned">Planned</option>
                <option value="in_progress">In Progress</option>
                <option value="paused">Paused</option>
                <option value="abandoned">Abandoned</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <div className="field full">
              <span>Description</span>
              <textarea
                rows="3"
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
              />
            </div>
            <div className="field full">
              <span>Abandonment reason</span>
              <textarea
                rows="2"
                value={form.abandonmentReason}
                onChange={(e) => set("abandonmentReason", e.target.value)}
              />
            </div>
          </div>
        </section>
        <section className="form-section">
          <h2>Project DNA</h2>
          <div className="form-grid">
            {[
              ["purpose", "Purpose"],
              ["problem", "Problem being solved"],
              ["technologies", "Technologies · comma separated"],
              ["languages", "Languages · comma separated"],
              ["frameworks", "Frameworks · comma separated"],
              ["integrations", "Integrations · comma separated"],
              ["features", "Features · one per line"],
              ["architecture", "Architecture"],
              ["dependencies", "Dependencies · one per line"],
              ["database", "Database structure"],
              ["challenges", "Technical challenges · one per line"],
              ["improvements", "Potential improvements · one per line"],
            ].map(([key, label]) => (
              <label className="field full" key={key}>
                <span>{label}</span>
                <textarea
                  rows="2"
                  value={form[key]}
                  onChange={(e) => set(key, e.target.value)}
                />
              </label>
            ))}
          </div>
        </section>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => nav(`/projects/${id}`)}
          >
            Cancel
          </button>
          <button className="btn btn-primary" disabled={busy}>
            <Save size={16} />
            {busy ? "Saving…" : "Save changes"}
          </button>
        </div>
      </form>
    </>
  );
}
function Field({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
    </label>
  );
}
