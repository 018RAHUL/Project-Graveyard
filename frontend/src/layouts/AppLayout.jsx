import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Activity,
  Archive,
  ChevronDown,
  CircleHelp,
  GitBranch,
  Github,
  LayoutDashboard,
  LogOut,
  Plus,
  Settings,
  Sparkles,
  Skull,
  Menu,
  X,
  Search,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
const groups = [
  {
    label: "WORKSPACE",
    links: [
      { to: "/", label: "Overview", icon: LayoutDashboard },
      { to: "/projects", label: "My projects", icon: Archive },
      { to: "/github/import", label: "Import from GitHub", icon: Github },
      { to: "/connections", label: "Project connections", icon: GitBranch },
    ],
  },
  {
    label: "REVIVAL",
    links: [
      { to: "/revival", label: "Revival center", icon: Sparkles },
      { to: "/activity", label: "Activity timeline", icon: Activity },
    ],
  },
];
export default function AppLayout() {
  const [mobile, setMobile] = useState(false);
  const { session, signOut } = useAuth();
  const navigate = useNavigate();
  const close = () => setMobile(false);
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobile ? "sidebar-open" : ""}`}>
        <div className="brand">
          <span className="brand-mark">
            <i />
            <i />
            <i />
            <i />
          </span>
          <span>
            Graveyard<span>.</span>
          </span>
        </div>
        <div className="workspace-switch">
          <div className="workspace-avatar">W</div>
          <div>
            <b>Personal workspace</b>
            <small>Free archive</small>
          </div>
          <ChevronDown size={15} />
        </div>
        <nav>
          {groups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>
              {group.links.map((link) => (
                <NavLink
                  end={link.to === "/"}
                  onClick={close}
                  className={({ isActive }) =>
                    `nav-link ${isActive ? "active" : ""}`
                  }
                  to={link.to}
                  key={link.to}
                >
                  <link.icon size={17} />
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <Sparkles size={16} />
            <b>Every project has a second life.</b>
            <p>Keep the context. Find the next spark.</p>
          </div>
          <NavLink to="/settings" className="nav-link" onClick={close}>
            <Settings size={17} />
            Settings
          </NavLink>
          <button
            className="profile-row"
            onClick={async () => {
              await signOut();
              navigate("/auth");
            }}
          >
            <div className="profile-avatar">
              {(session?.user?.user_metadata?.full_name ||
                session?.user?.email ||
                "U")[0].toUpperCase()}
            </div>
            <div>
              <b>{session?.user?.user_metadata?.full_name || "Your account"}</b>
              <small>{session?.user?.email}</small>
            </div>
            <LogOut size={16} />
          </button>
        </div>
      </aside>
      <div className="main-wrap">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobile(!mobile)}>
            {mobile ? <X /> : <Menu />}
          </button>
          <div className="breadcrumb">
            <span>Workspace</span>
            <span>/</span>
            <b>Project Graveyard</b>
          </div>
          <div className="topbar-actions">
            <span className="secure-label">
              <i /> Private workspace
            </span>
            <button
              className="topbar-icon"
              title="Search"
              onClick={() => navigate("/projects")}
            >
              <Search size={18} />
            </button>
            <button
              className="btn btn-primary btn-small"
              onClick={() => navigate("/projects/new")}
            >
              <Plus size={16} />
              New project
            </button>
          </div>
        </header>
        <main className="content">
          <Outlet />
        </main>
        <footer className="footer">
          <span>© {new Date().getFullYear()} Graveyard</span>
          <span>
            <CircleHelp size={13} /> Built for ideas that deserve another life.
          </span>
        </footer>
      </div>
      {mobile && (
        <button
          className="mobile-scrim"
          onClick={close}
          aria-label="Close navigation"
        />
      )}
    </div>
  );
}
